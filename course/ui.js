'use strict';

(function () {
  const catalog = globalThis.CyberCourse;
  const planApi = globalThis.CyberPlan;
  const storeApi = globalThis.CyberStore;
  if (!catalog || !planApi || !storeApi) return;

  const store = storeApi.createStore(globalThis.localStorage);
  const title = document.getElementById('page-title');
  const eyebrow = document.getElementById('eyebrow');
  const overview = document.getElementById('view-overview');
  const courseView = document.getElementById('view-course');
  const planView = document.getElementById('view-plan');
  const entryMeta = document.getElementById('course-entry-meta');
  let draft = null;

  catalog.validateCatalog();

  function el(tag, props, kids) {
    const node = document.createElement(tag);
    const data = props || {};
    Object.keys(data).forEach(function (key) {
      const value = data[key];
      if (key === 'text') node.textContent = value == null ? '' : String(value);
      else if (key === 'hidden') node.hidden = Boolean(value);
      else if (key === 'disabled') node.disabled = Boolean(value);
      else if (key === 'value') node.value = value == null ? '' : String(value);
      else if (typeof value === 'function' && key.indexOf('on') === 0) {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (value != null && value !== false) {
        node.setAttribute(key, String(value));
      }
    });
    (kids || []).forEach(function (kid) {
      if (kid == null || kid === false) return;
      node.append(kid);
    });
    return node;
  }

  function clear(node) {
    node.replaceChildren();
  }

  function go(hash) {
    if (location.hash === hash) render({ focus: true });
    else location.hash = hash;
  }

  function parseHash() {
    const parts = (location.hash || '#/oversikt').replace(/^#\/?/, '').split('/').filter(Boolean);
    const head = parts[0] || 'oversikt';
    if (head === 'laereplan') return { name: 'plan' };
    if (head === 'kjop') return { name: 'kjop' };
    if (head === 'kurs') {
      return { name: 'course', courseId: parts[1] || '', chapterId: decodeURIComponent(parts[2] || '') };
    }
    return { name: 'overview' };
  }

  function owned() {
    return Boolean(store.loadPurchase());
  }

  function formatWhen(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('nb-NO', {
      timeZone: 'Europe/Oslo',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date) + ' norsk tid';
  }

  function visibleList(plan) {
    const list = [];
    planApi.visibleCourses(plan).forEach(function (course) {
      course.modules.forEach(function (mod) {
        mod.chapters.forEach(function (chapter) {
          list.push(chapter);
        });
      });
    });
    return list;
  }

  function readCount(plan) {
    const progress = store.loadProgress();
    return visibleList(plan).filter(function (chapter) {
      return progress.read[chapter.id];
    }).length;
  }

  function setChrome(route) {
    const onOverview = route.name === 'overview';
    document.body.classList.toggle('is-overview', onOverview);
    overview.hidden = !onOverview;
    courseView.hidden = route.name !== 'course' && route.name !== 'kjop';
    planView.hidden = route.name !== 'plan';
    [
      ['overview', 'tab-overview'],
      ['course', 'tab-course'],
      ['plan', 'tab-plan'],
    ].forEach(function (pair) {
      const button = document.getElementById(pair[1]);
      const selected = pair[0] === 'course'
        ? route.name === 'course' || route.name === 'kjop'
        : route.name === pair[0];
      button.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    const receipt = store.loadPurchase();
    entryMeta.textContent = receipt
      ? 'Kjøpt for 60 kr · ' + formatWhen(receipt.purchasedAt)
      : '60 kr · innledning og Kali';
  }

  function heading(text, kicker) {
    title.textContent = text;
    eyebrow.textContent = kicker;
    document.title = text === 'Sikkerhet' ? 'Sikkerhet' : text + ' · Sikkerhet';
  }

  function priceBlock() {
    return el('p', { class: 'price', text: catalog.PRODUCT.priceLabel });
  }

  function backButton(hash, label) {
    return el('button', {
      type: 'button',
      class: 'ghost',
      text: label,
      onclick: function () { go(hash); },
    });
  }

  function renderHome() {
    const plan = store.loadPlan();
    const courses = planApi.visibleCourses(plan);
    const total = visibleList(plan).length;
    const receipt = store.loadPurchase();
    clear(courseView);
    heading('Kurs', 'Cybersikkerhet');
    courseView.append(
      priceBlock(),
      el('p', {
        class: 'lede',
        text: 'Innledningskurs fra scratch, og Kali Linux med ett kapittel per verktøy. Hele pakken koster 60 kr.',
      }),
      el('p', {
        class: 'count',
        text: readCount(plan) + ' av ' + total + ' kapitler lest',
      })
    );
    if (receipt) {
      courseView.append(el('p', {
        class: 'reading',
        text: 'Kjøpt for 60 kr ' + formatWhen(receipt.purchasedAt) + '. Registrert på denne telefonen. Ingen kort eller Vipps er trukket.',
      }));
    } else {
      courseView.append(el('button', {
        type: 'button',
        text: 'Kjøp for 60 kr',
        onclick: function () { go('#/kjop'); },
      }));
    }
    courses.forEach(function (course) {
      const count = course.modules.reduce(function (sum, mod) {
        return sum + mod.chapters.length;
      }, 0);
      courseView.append(el('button', {
        type: 'button',
        class: 'row',
        onclick: function () { go('#/kurs/' + course.id); },
      }, [
        el('span', { class: 'grow' }, [
          el('span', { class: 'name', text: course.title }),
          el('span', { class: 'sub', text: count + ' kapitler · ' + course.blurb }),
        ]),
      ]));
    });
  }

  function renderCourse(courseId) {
    const plan = store.loadPlan();
    const courses = planApi.visibleCourses(plan);
    const course = courses.find(function (item) { return item.id === courseId; });
    clear(courseView);
    if (!course) {
      heading('Kurs', '60 kr');
      courseView.append(el('p', { class: 'reading', text: 'Kurset har ingen synlige kapitler.' }));
      courseView.append(backButton('#/kurs', 'Til kursene'));
      return;
    }
    heading(course.title, '60 kr');
    courseView.append(el('p', { class: 'lede', text: course.blurb }));
    const progress = store.loadProgress();
    let number = 0;
    course.modules.forEach(function (mod) {
      courseView.append(el('h2', { text: mod.title }));
      mod.chapters.forEach(function (chapter) {
        number += 1;
        const locked = catalog.isLocked(chapter.id, owned());
        const bits = [chapter.minutes + ' min'];
        if (locked) bits.push('Låst');
        else if (chapter.id === catalog.PRODUCT.previewChapterId && !owned()) bits.push('Åpen');
        if (progress.read[chapter.id]) bits.push('Lest');
        const label = String(number).padStart(2, '0');
        courseView.append(el('button', {
          type: 'button',
          class: 'row',
          onclick: function () {
            if (locked) go('#/kjop');
            else go('#/kurs/' + course.id + '/' + encodeURIComponent(chapter.id));
          },
        }, [
          el('span', { class: 'num', text: label }),
          el('span', { class: 'grow' }, [
            el('span', { class: 'name', text: chapter.title }),
            el('span', { class: 'sub', text: bits.join(' · ') }),
          ]),
        ]));
      });
    });
    courseView.append(backButton('#/kurs', 'Til kursene'));
  }

  function neighbor(courseId, chapterId, delta) {
    const list = planApi.courseChapters(store.loadPlan(), courseId);
    const index = list.findIndex(function (item) { return item.id === chapterId; });
    if (index < 0) return null;
    return list[index + delta] || null;
  }

  function renderReader(courseId, chapterId) {
    const chapter = planApi.readChapter(store.loadPlan(), chapterId);
    clear(courseView);
    if (!chapter || chapter.courseId !== courseId) {
      heading('Kurs', '60 kr');
      courseView.append(el('p', { class: 'reading', text: 'Kapittelet er skjult eller finnes ikke.' }));
      courseView.append(backButton('#/kurs/' + courseId, 'Tilbake'));
      return;
    }
    if (catalog.isLocked(chapter.id, owned())) {
      go('#/kjop');
      return;
    }
    heading(chapter.title, chapter.moduleTitle);
    const progress = store.loadProgress();
    courseView.append(el('p', { class: 'lede', text: chapter.summary }));
    if (chapter.goals && chapter.goals.length) {
      const list = el('ul', { class: 'goals' });
      chapter.goals.forEach(function (goal) {
        list.append(el('li', { text: goal }));
      });
      courseView.append(el('h2', { text: 'Mål' }), list);
    }
    (chapter.blocks || []).forEach(function (block) {
      courseView.append(
        el('h2', { text: block.heading }),
        el('p', { class: 'reading', text: block.text })
      );
    });
    if (chapter.quiz) renderQuiz(chapter, progress);
    const read = Boolean(progress.read[chapter.id]);
    courseView.append(el('button', {
      type: 'button',
      class: read ? 'ghost' : '',
      text: read ? 'Lest' : 'Merk som lest',
      disabled: read,
      onclick: function () {
        store.markRead(chapter.id);
        render({ keepScroll: true });
      },
    }));
    const previous = neighbor(courseId, chapter.id, -1);
    const next = neighbor(courseId, chapter.id, 1);
    if (previous) {
      courseView.append(el('button', {
        type: 'button',
        class: 'ghost',
        text: 'Forrige: ' + previous.title,
        onclick: function () { openChapter(courseId, previous); },
      }));
    }
    if (next) {
      courseView.append(el('button', {
        type: 'button',
        text: 'Neste: ' + next.title,
        onclick: function () { openChapter(courseId, next); },
      }));
    }
    courseView.append(backButton('#/kurs/' + courseId, 'Til kapittellisten'));
  }

  function openChapter(courseId, chapter) {
    if (catalog.isLocked(chapter.id, owned())) go('#/kjop');
    else go('#/kurs/' + courseId + '/' + encodeURIComponent(chapter.id));
  }

  function renderQuiz(chapter, progress) {
    const quiz = chapter.quiz;
    const prior = progress.quiz[chapter.id];
    courseView.append(el('h2', { text: 'Sjekk deg selv' }));
    courseView.append(el('p', { class: 'reading', text: quiz.question }));
    const result = el('p', { class: 'meta', role: 'status' });
    if (prior === 'right') result.textContent = 'Riktig.';
    if (prior === 'wrong') result.textContent = 'Det var ikke svaret. Les kapittelet en gang til.';
    quiz.choices.forEach(function (choice, index) {
      const pressed = prior != null && index === quiz.answer;
      courseView.append(el('button', {
        type: 'button',
        class: 'ghost choice' + (prior != null && index === quiz.answer ? ' right' : ''),
        text: choice,
        disabled: prior != null,
        'aria-pressed': pressed ? 'true' : 'false',
        onclick: function () {
          const correct = index === quiz.answer;
          store.recordQuiz(chapter.id, correct);
          render({ keepScroll: true });
        },
      }));
    });
    courseView.append(result);
  }

  function renderPay() {
    const receipt = store.loadPurchase();
    clear(courseView);
    heading('Kjøp', '60 kr');
    courseView.append(
      priceBlock(),
      el('p', {
        class: 'reading',
        text: 'Hele pakken koster 60 kr. Du får innledningskurset og alle Kali-kapitlene, ett verktøy per kapittel. Det første kapittelet er åpent.',
      }),
      el('p', {
        class: 'lede',
        text: 'Kjøpet lagres på denne telefonen. Kort og Vipps er ikke koblet til, så det trekkes ingen penger.',
      })
    );
    if (receipt) {
      courseView.append(el('p', {
        class: 'reading',
        text: 'Allerede registrert for 60 kr, ' + formatWhen(receipt.purchasedAt) + '.',
      }));
      courseView.append(el('button', {
        type: 'button',
        text: 'Til kurset',
        onclick: function () { go('#/kurs'); },
      }));
      courseView.append(el('button', {
        type: 'button',
        class: 'ghost',
        text: 'Fjern registreringen på denne telefonen',
        onclick: function () {
          store.clearPurchase();
          render();
        },
      }));
      return;
    }
    courseView.append(el('button', {
      type: 'button',
      text: 'Registrer kjøp på 60 kr',
      onclick: function () {
        store.savePurchase();
        go('#/kurs');
      },
    }));
    courseView.append(backButton('#/kurs', 'Tilbake'));
  }

  function field(label, control) {
    return el('label', { class: 'field' }, [
      el('span', { class: 'field-label', text: label }),
      control,
    ]);
  }

  function renderPlan() {
    const plan = store.loadPlan();
    clear(planView);
    heading('Læreplan', '60 kr');
    planView.append(
      priceBlock(),
      el('p', {
        class: 'lede',
        text: 'Rekkefølgen her er rekkefølgen i kurset. Ferdige kapitler kan skjules. Kapitler du legger til, kan endres og slettes. Prisen ligger fast på 60 kr.',
      })
    );
    if (draft && draft.error) {
      planView.append(el('p', { class: 'error', role: 'alert', text: draft.error }));
    }
    planView.append(el('div', { class: 'actions' }, [
      el('button', {
        type: 'button',
        class: 'mini',
        text: 'Nytt kapittel',
        onclick: function () {
          draft = {
            kind: 'chapter',
            editing: false,
            id: '',
            moduleId: plan.modules[0] ? plan.modules[0].id : '',
            title: '',
            summary: '',
            goals: '',
            what: '',
            defense: '',
            boundary: '',
            error: '',
          };
          render({ scrollForm: true });
        },
      }),
      el('button', {
        type: 'button',
        class: 'mini',
        text: 'Ny modul',
        onclick: function () {
          draft = { kind: 'module', title: '', error: '' };
          render({ scrollForm: true });
        },
      }),
      el('button', {
        type: 'button',
        class: 'mini',
        text: 'Eksporter',
        onclick: exportPlan,
      }),
      el('button', {
        type: 'button',
        class: 'mini',
        text: 'Importer',
        onclick: function () {
          document.getElementById('plan-file').click();
        },
      }),
      el('button', {
        type: 'button',
        class: 'mini',
        text: 'Nullstill',
        onclick: function () {
          if (!globalThis.confirm('Nullstille læreplanen til pakken slik den ble levert?')) return;
          store.resetPlan();
          draft = null;
          render({ keepScroll: true });
        },
      }),
    ]));
    const file = el('input', { id: 'plan-file', type: 'file', accept: 'application/json', hidden: true });
    file.addEventListener('change', function () {
      const chosen = file.files && file.files[0];
      if (!chosen) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          store.savePlan(JSON.parse(String(reader.result || '')));
          draft = null;
        } catch (error) {
          draft = { kind: 'notice', error: 'Filen er ikke en læreplan.' };
        }
        render({ keepScroll: true });
      };
      reader.readAsText(chosen);
    });
    planView.append(file);
    if (draft && draft.kind === 'module') renderModuleForm();
    if (draft && draft.kind === 'chapter') renderChapterForm(plan);
    plan.modules.forEach(function (mod) {
      planView.append(el('h2', { text: mod.title }));
      if (mod.custom) {
        planView.append(el('button', {
          type: 'button',
          class: 'mini',
          text: 'Slett modul',
          onclick: function () {
            if (!globalThis.confirm('Slette modulen og kapitlene i den?')) return;
            const result = planApi.removeModule(store.loadPlan(), mod.id);
            if (result.error) {
              draft = { kind: 'notice', error: result.error };
            } else {
              store.savePlan(result.plan);
              draft = null;
            }
            render({ keepScroll: true });
          },
        }));
      }
      if (!mod.chapters.length) {
        planView.append(el('p', { class: 'lede', text: 'Ingen kapitler i modulen ennå.' }));
      }
      mod.chapters.forEach(function (entry, index) {
        const resolved = entry.custom ? entry : catalog.findChapter(entry.id);
        const name = resolved ? resolved.title : entry.id;
        planView.append(el('div', { class: 'plan-row' }, [
          el('p', { class: 'reading', text: name }),
          el('p', {
            class: 'sub',
            text: (entry.hidden ? 'Skjult' : 'Synlig') + (entry.custom ? ' · Eget kapittel' : ''),
          }),
          el('div', { class: 'actions' }, [
            el('button', {
              type: 'button',
              class: 'mini',
              text: 'Opp',
              disabled: index === 0,
              onclick: function () {
                store.savePlan(planApi.moveChapter(store.loadPlan(), entry.id, -1));
                render({ keepScroll: true });
              },
            }),
            el('button', {
              type: 'button',
              class: 'mini',
              text: 'Ned',
              disabled: index === mod.chapters.length - 1,
              onclick: function () {
                store.savePlan(planApi.moveChapter(store.loadPlan(), entry.id, 1));
                render({ keepScroll: true });
              },
            }),
            el('button', {
              type: 'button',
              class: 'mini',
              text: entry.hidden ? 'Vis' : 'Skjul',
              onclick: function () {
                store.savePlan(planApi.setHidden(store.loadPlan(), entry.id, !entry.hidden));
                render({ keepScroll: true });
              },
            }),
            entry.custom ? el('button', {
              type: 'button',
              class: 'mini',
              text: 'Endre',
              onclick: function () { startEdit(mod.id, entry); },
            }) : null,
            entry.custom ? el('button', {
              type: 'button',
              class: 'mini danger',
              text: 'Slett',
              onclick: function () {
                if (!globalThis.confirm('Slette dette kapittelet?')) return;
                const result = planApi.removeChapter(store.loadPlan(), entry.id);
                if (result.error) draft = { kind: 'notice', error: result.error };
                else {
                  store.savePlan(result.plan);
                  draft = null;
                }
                render({ keepScroll: true });
              },
            }) : null,
          ]),
        ]));
      });
    });
  }

  function startEdit(moduleId, entry) {
    const blocks = {};
    (entry.blocks || []).forEach(function (block) {
      blocks[block.heading] = block.text;
    });
    draft = {
      kind: 'chapter',
      editing: true,
      id: entry.id,
      moduleId: moduleId,
      title: entry.title || '',
      summary: entry.summary || '',
      goals: (entry.goals || []).join('\n'),
      what: blocks['Hva det er'] || '',
      defense: blocks.Forsvaret || '',
      boundary: blocks.Grense || '',
      error: '',
    };
    render({ scrollForm: true });
  }

  function renderModuleForm() {
    const input = el('input', {
      type: 'text',
      maxlength: '80',
      value: draft.title,
      oninput: function (event) { draft.title = event.target.value; },
    });
    planView.append(el('section', { class: 'card' }, [
      el('h2', { text: 'Ny modul' }),
      field('Navn', input),
      el('button', {
        type: 'button',
        text: 'Lagre modul',
        onclick: function () {
          const result = planApi.addModule(store.loadPlan(), draft.title);
          if (result.error) {
            draft.error = result.error;
          } else {
            store.savePlan(result.plan);
            draft = null;
          }
          render({ keepScroll: true });
        },
      }),
    ]));
  }

  function renderChapterForm(plan) {
    const select = el('select', {
      onchange: function (event) { draft.moduleId = event.target.value; },
    });
    plan.modules.forEach(function (mod) {
      const option = el('option', { value: mod.id, text: mod.title });
      if (mod.id === draft.moduleId) option.selected = true;
      select.append(option);
    });
    function box(key, multiline) {
      const control = el(multiline ? 'textarea' : 'input', {
        type: multiline ? null : 'text',
        value: draft[key],
        oninput: function (event) { draft[key] = event.target.value; },
      });
      if (multiline) control.rows = 4;
      return control;
    }
    planView.append(el('section', { class: 'card composer' }, [
      el('h2', { text: draft.editing ? 'Endre kapittel' : 'Nytt kapittel' }),
      field('Modul', select),
      field('Tittel', box('title', false)),
      field('Sammendrag', box('summary', false)),
      field('Læringsmål, ett per linje', box('goals', true)),
      field('Hva det er', box('what', true)),
      field('Forsvaret', box('defense', true)),
      field('Grense', box('boundary', true)),
      el('button', {
        type: 'button',
        text: 'Lagre kapittel',
        onclick: function () {
          const result = planApi.addChapter(store.loadPlan(), draft);
          if (result.error) draft.error = result.error;
          else {
            store.savePlan(result.plan);
            draft = null;
          }
          render({ keepScroll: true });
        },
      }),
    ]));
  }

  function exportPlan() {
    const blob = new Blob([JSON.stringify(store.loadPlan(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = el('a', { href: url, download: 'laereplan-cybersikkerhet.json' });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function render(options) {
    const y = window.scrollY;
    const route = parseHash();
    setChrome(route);
    if (route.name === 'overview') heading('Sikkerhet', 'AI Security 2026');
    if (route.name === 'kjop') renderPay();
    else if (route.name === 'plan') renderPlan();
    else if (route.name === 'course' && route.chapterId) renderReader(route.courseId, route.chapterId);
    else if (route.name === 'course' && route.courseId) renderCourse(route.courseId);
    else if (route.name === 'course') renderHome();
    if (options && options.focus) {
      title.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (options && options.keepScroll) {
      window.scrollTo(0, y);
    } else if (options && options.scrollForm) {
      const form = planView.querySelector('.composer, section.card');
      if (form) form.scrollIntoView({ block: 'start' });
    }
  }

  document.getElementById('tab-overview').addEventListener('click', function () { go('#/oversikt'); });
  document.getElementById('tab-course').addEventListener('click', function () { go('#/kurs'); });
  document.getElementById('tab-plan').addEventListener('click', function () { go('#/laereplan'); });
  document.getElementById('open-course').addEventListener('click', function () { go('#/kurs'); });
  window.addEventListener('hashchange', function () { render({ focus: true }); });
  render({ keepScroll: true });
})();

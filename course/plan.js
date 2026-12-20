'use strict';

(function (root, factory) {
  const catalog = typeof module === 'object' && module.exports
    ? require('./catalog.js')
    : root.CyberCourse;
  const api = factory(catalog);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.CyberPlan = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (catalog) {
  const ID_PATTERN = /^[a-z0-9-]{1,80}$/;
  const LIMITS = {
    title: 80,
    summary: 500,
    goal: 200,
    goals: 6,
    block: 2000,
    modules: 30,
    customChapters: 100,
  };

  function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .trim()
      .slice(0, max);
  }

  function seedMaps() {
    const moduleOrder = [];
    const modules = new Map();
    const chapterModule = new Map();
    catalog.getCourses().forEach(function (course) {
      course.modules.forEach(function (mod) {
        const ids = mod.chapters.map(function (item) {
          chapterModule.set(item.id, mod.id);
          return item.id;
        });
        moduleOrder.push(mod.id);
        modules.set(mod.id, {
          id: mod.id,
          courseId: course.id,
          title: mod.title,
          ids: ids,
        });
      });
    });
    return { moduleOrder: moduleOrder, modules: modules, chapterModule: chapterModule };
  }

  function buildSeed() {
    const maps = seedMaps();
    return {
      version: 1,
      priceKr: catalog.PRODUCT.priceKr,
      currency: catalog.PRODUCT.currency,
      productId: catalog.PRODUCT.id,
      title: catalog.PRODUCT.title,
      modules: maps.moduleOrder.map(function (id) {
        const mod = maps.modules.get(id);
        return {
          id: mod.id,
          courseId: mod.courseId,
          title: mod.title,
          custom: false,
          chapters: mod.ids.map(function (chapterId) {
            return { id: chapterId, hidden: false, custom: false };
          }),
        };
      }),
    };
  }

  function cleanCustom(entry) {
    if (!entry || entry.custom !== true || !ID_PATTERN.test(entry.id || '')) return null;
    if (entry.id.indexOf('egen-') !== 0) return null;
    const title = cleanText(entry.title, LIMITS.title);
    if (!title) return null;
    const goals = Array.isArray(entry.goals) ? entry.goals : [];
    const blocks = Array.isArray(entry.blocks) ? entry.blocks : [];
    return {
      id: entry.id,
      hidden: entry.hidden === true,
      custom: true,
      title: title,
      summary: cleanText(entry.summary, LIMITS.summary),
      minutes: Number.isFinite(entry.minutes) ? Math.min(Math.max(entry.minutes, 1), 180) : 8,
      goals: goals.slice(0, LIMITS.goals).map(function (goal) {
        return cleanText(goal, LIMITS.goal);
      }).filter(Boolean),
      blocks: blocks.slice(0, 6).map(function (block) {
        return {
          heading: cleanText(block && block.heading, LIMITS.title) || 'Notat',
          text: cleanText(block && block.text, LIMITS.block),
        };
      }).filter(function (block) {
        return block.text;
      }),
    };
  }

  function normalizePlan(input) {
    const seed = buildSeed();
    const maps = seedMaps();
    const rawModules = input && Array.isArray(input.modules) ? input.modules : [];
    const hiddenSeed = new Map();
    const customById = new Map();
    const orderByModule = new Map();
    const extraModules = [];

    rawModules.forEach(function (mod) {
      if (!mod || typeof mod.id !== 'string' || !ID_PATTERN.test(mod.id)) return;
      const ids = [];
      const chapters = Array.isArray(mod.chapters) ? mod.chapters : [];
      chapters.forEach(function (entry) {
        if (!entry || typeof entry.id !== 'string') return;
        if (entry.custom === true) {
          const cleaned = cleanCustom(entry);
          if (!cleaned) return;
          if (!customById.has(cleaned.id)) customById.set(cleaned.id, cleaned);
          ids.push(cleaned.id);
          return;
        }
        if (maps.chapterModule.has(entry.id)) {
          hiddenSeed.set(entry.id, entry.hidden === true);
          ids.push(entry.id);
        }
      });
      if (maps.modules.has(mod.id)) {
        orderByModule.set(mod.id, ids);
        return;
      }
      if (mod.custom === true && mod.courseId === 'egen') {
        extraModules.push({
          id: mod.id,
          courseId: 'egen',
          title: cleanText(mod.title, LIMITS.title) || 'Egen modul',
          custom: true,
          order: ids,
        });
      }
    });

    const placedCustom = new Set();
    const modules = seed.modules.map(function (mod) {
      const wanted = orderByModule.get(mod.id) || [];
      const seen = new Set();
      const chapters = [];
      wanted.forEach(function (id) {
        if (seen.has(id)) return;
        if (maps.chapterModule.get(id) === mod.id) {
          seen.add(id);
          chapters.push({ id: id, hidden: hiddenSeed.get(id) === true, custom: false });
          return;
        }
        if (customById.has(id)) {
          seen.add(id);
          placedCustom.add(id);
          chapters.push(customById.get(id));
        }
      });
      maps.modules.get(mod.id).ids.forEach(function (id) {
        if (seen.has(id)) return;
        chapters.push({ id: id, hidden: hiddenSeed.get(id) === true, custom: false });
      });
      return {
        id: mod.id,
        courseId: mod.courseId,
        title: mod.title,
        custom: false,
        chapters: chapters,
      };
    });

    extraModules.slice(0, 20).forEach(function (mod) {
      const chapters = [];
      const seen = new Set();
      mod.order.forEach(function (id) {
        if (seen.has(id) || !customById.has(id) || placedCustom.has(id)) return;
        seen.add(id);
        placedCustom.add(id);
        chapters.push(customById.get(id));
      });
      modules.push({
        id: mod.id,
        courseId: 'egen',
        title: mod.title,
        custom: true,
        chapters: chapters,
      });
    });

    return {
      version: 1,
      priceKr: 60,
      currency: 'NOK',
      productId: catalog.PRODUCT.id,
      title: catalog.PRODUCT.title,
      modules: modules.slice(0, LIMITS.modules),
    };
  }

  function clonePlan(plan) {
    return JSON.parse(JSON.stringify(plan));
  }

  function findLocation(plan, chapterId) {
    for (let m = 0; m < plan.modules.length; m += 1) {
      const chapters = plan.modules[m].chapters;
      for (let c = 0; c < chapters.length; c += 1) {
        if (chapters[c].id === chapterId) {
          return { moduleIndex: m, chapterIndex: c };
        }
      }
    }
    return null;
  }

  function moveChapter(plan, chapterId, direction) {
    const next = clonePlan(normalizePlan(plan));
    const place = findLocation(next, chapterId);
    if (!place) return next;
    const delta = direction < 0 ? -1 : 1;
    const target = place.chapterIndex + delta;
    const chapters = next.modules[place.moduleIndex].chapters;
    if (target < 0 || target >= chapters.length) return next;
    const current = chapters[place.chapterIndex];
    chapters[place.chapterIndex] = chapters[target];
    chapters[target] = current;
    return next;
  }

  function setHidden(plan, chapterId, hidden) {
    const next = clonePlan(normalizePlan(plan));
    const place = findLocation(next, chapterId);
    if (!place) return next;
    next.modules[place.moduleIndex].chapters[place.chapterIndex].hidden = hidden === true;
    return next;
  }

  function customCount(plan) {
    let count = 0;
    plan.modules.forEach(function (mod) {
      mod.chapters.forEach(function (entry) {
        if (entry.custom) count += 1;
      });
    });
    return count;
  }

  function addModule(plan, title) {
    const next = clonePlan(normalizePlan(plan));
    const own = next.modules.filter(function (mod) {
      return mod.custom;
    }).length;
    if (own >= 20) return { plan: next, error: 'Du kan ha maks 20 egne moduler.' };
    const name = cleanText(title, LIMITS.title);
    if (!name) return { plan: next, error: 'Modulen trenger et navn.' };
    let id = 'modul-' + Math.random().toString(36).slice(2, 10);
    const taken = new Set(next.modules.map(function (mod) { return mod.id; }));
    while (taken.has(id) || !ID_PATTERN.test(id)) {
      id = 'modul-' + Math.random().toString(36).slice(2, 10);
    }
    next.modules.push({
      id: id,
      courseId: 'egen',
      title: name,
      custom: true,
      chapters: [],
    });
    return { plan: next, error: '' };
  }

  function chapterDraft(input, id, hidden) {
    const goals = String(input.goals || '').split('\n').map(function (line) {
      return cleanText(line, LIMITS.goal);
    }).filter(Boolean).slice(0, LIMITS.goals);
    const blocks = [
      { heading: 'Hva det er', text: cleanText(input.what, LIMITS.block) },
      { heading: 'Forsvaret', text: cleanText(input.defense, LIMITS.block) },
      { heading: 'Grense', text: cleanText(input.boundary, LIMITS.block) },
    ].filter(function (block) { return block.text; });
    return {
      id: id,
      hidden: hidden === true,
      custom: true,
      title: cleanText(input.title, LIMITS.title),
      summary: cleanText(input.summary, LIMITS.summary),
      minutes: 8,
      goals: goals,
      blocks: blocks,
    };
  }

  function addChapter(plan, input) {
    const next = clonePlan(normalizePlan(plan));
    const moduleId = input && input.moduleId;
    const mod = next.modules.find(function (item) { return item.id === moduleId; });
    if (!mod) return { plan: next, error: 'Velg en modul.' };
    const title = cleanText(input && input.title, LIMITS.title);
    if (!title) return { plan: next, error: 'Kapittelet trenger en tittel.' };
    const requestedId = cleanText(input && input.id, 80);
    const editing = Boolean(input && input.editing && ID_PATTERN.test(requestedId) && requestedId.indexOf('egen-') === 0);
    if (!editing && customCount(next) >= LIMITS.customChapters) {
      return { plan: next, error: 'Du kan ha maks 100 egne kapitler.' };
    }
    if (editing) {
      const place = findLocation(next, requestedId);
      if (!place) return { plan: next, error: 'Kapittelet finnes ikke.' };
      const existing = next.modules[place.moduleIndex].chapters[place.chapterIndex];
      if (!existing.custom) return { plan: next, error: 'Ferdige kapitler kan skjules, ikke skrives om.' };
      const draft = chapterDraft(input, requestedId, existing.hidden);
      if (next.modules[place.moduleIndex].id === mod.id) {
        next.modules[place.moduleIndex].chapters[place.chapterIndex] = draft;
        return { plan: next, error: '' };
      }
      next.modules[place.moduleIndex].chapters.splice(place.chapterIndex, 1);
      mod.chapters.push(draft);
      return { plan: next, error: '' };
    }
    mod.chapters.push(chapterDraft(input, 'egen-' + Math.random().toString(36).slice(2, 10), false));
    return { plan: next, error: '' };
  }

  function removeChapter(plan, chapterId) {
    const next = clonePlan(normalizePlan(plan));
    const place = findLocation(next, chapterId);
    if (!place) return { plan: next, error: 'Kapittelet finnes ikke.' };
    const entry = next.modules[place.moduleIndex].chapters[place.chapterIndex];
    if (!entry.custom) {
      return { plan: next, error: 'Ferdige kapitler kan skjules, ikke slettes.' };
    }
    next.modules[place.moduleIndex].chapters.splice(place.chapterIndex, 1);
    return { plan: next, error: '' };
  }

  function removeModule(plan, moduleId) {
    const next = clonePlan(normalizePlan(plan));
    const index = next.modules.findIndex(function (mod) { return mod.id === moduleId; });
    if (index < 0) return { plan: next, error: 'Modulen finnes ikke.' };
    if (!next.modules[index].custom) {
      return { plan: next, error: 'Ferdige moduler blir stående.' };
    }
    next.modules.splice(index, 1);
    return { plan: next, error: '' };
  }

  function resolveEntry(entry) {
    if (entry.custom) {
      return {
        id: entry.id,
        courseId: 'egen',
        moduleId: '',
        moduleTitle: '',
        title: entry.title,
        tool: '',
        minutes: entry.minutes || 8,
        summary: entry.summary || '',
        goals: entry.goals || [],
        ai: '',
        blocks: entry.blocks || [],
        quiz: null,
        custom: true,
        hidden: entry.hidden === true,
      };
    }
    const seed = catalog.findChapter(entry.id);
    if (!seed) return null;
    return Object.assign({}, seed, { hidden: entry.hidden === true, custom: false });
  }

  function visibleCourses(plan) {
    const normalized = normalizePlan(plan);
    const grouped = new Map();
    catalog.getCourses().forEach(function (course) {
      grouped.set(course.id, {
        id: course.id,
        title: course.title,
        blurb: course.blurb,
        modules: [],
      });
    });
    grouped.set('egen', {
      id: 'egen',
      title: 'Egne kapitler',
      blurb: 'Kapitler du har lagt til i en egen modul.',
      modules: [],
    });
    normalized.modules.forEach(function (mod) {
      const chapters = [];
      mod.chapters.forEach(function (entry) {
        if (entry.hidden) return;
        const resolved = resolveEntry(entry);
        if (!resolved) return;
        resolved.moduleId = mod.id;
        resolved.moduleTitle = mod.title;
        resolved.courseId = mod.courseId;
        chapters.push(resolved);
      });
      if (!chapters.length) return;
      const bucket = grouped.get(mod.courseId) || grouped.get('egen');
      bucket.modules.push({
        id: mod.id,
        title: mod.title,
        chapters: chapters,
      });
    });
    return ['innledning', 'kali', 'egen'].map(function (id) {
      return grouped.get(id);
    }).filter(function (course) {
      return course && course.modules.length;
    });
  }

  function courseChapters(plan, courseId) {
    const courses = visibleCourses(plan);
    const course = courses.find(function (item) { return item.id === courseId; });
    if (!course) return [];
    const list = [];
    course.modules.forEach(function (mod) {
      mod.chapters.forEach(function (item) {
        list.push(item);
      });
    });
    return list;
  }

  function readChapter(plan, chapterId) {
    const normalized = normalizePlan(plan);
    const place = findLocation(normalized, chapterId);
    if (!place) return null;
    const entry = normalized.modules[place.moduleIndex].chapters[place.chapterIndex];
    if (entry.hidden) return null;
    const resolved = resolveEntry(entry);
    if (!resolved) return null;
    resolved.moduleTitle = normalized.modules[place.moduleIndex].title;
    resolved.courseId = normalized.modules[place.moduleIndex].courseId;
    return resolved;
  }

  return {
    buildSeed: buildSeed,
    normalizePlan: normalizePlan,
    moveChapter: moveChapter,
    setHidden: setHidden,
    addModule: addModule,
    addChapter: addChapter,
    removeChapter: removeChapter,
    removeModule: removeModule,
    visibleCourses: visibleCourses,
    courseChapters: courseChapters,
    readChapter: readChapter,
    cleanText: cleanText,
  };
});

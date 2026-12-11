'use strict';

(function (root, factory) {
  const planApi = typeof module === 'object' && module.exports
    ? require('./plan.js')
    : root.CyberPlan;
  const catalog = typeof module === 'object' && module.exports
    ? require('./catalog.js')
    : root.CyberCourse;
  const api = factory(planApi, catalog);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.CyberStore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (planApi, catalog) {
  const PLAN_KEY = 'sikkerhet.plan.v1';
  const PURCHASE_KEY = 'sikkerhet.purchase.v1';
  const PROGRESS_KEY = 'sikkerhet.progress.v1';

  function memoryStorage() {
    const data = new Map();
    return {
      getItem: function (key) {
        return data.has(key) ? data.get(key) : null;
      },
      setItem: function (key, value) {
        data.set(key, String(value));
      },
      removeItem: function (key) {
        data.delete(key);
      },
    };
  }

  function createStore(storage, clock) {
    const box = storage || memoryStorage();
    const now = clock || function () { return new Date(); };

    function loadPlan() {
      const raw = box.getItem(PLAN_KEY);
      if (!raw) return planApi.buildSeed();
      try {
        return planApi.normalizePlan(JSON.parse(raw));
      } catch (error) {
        return planApi.buildSeed();
      }
    }

    function savePlan(plan) {
      const normalized = planApi.normalizePlan(plan);
      box.setItem(PLAN_KEY, JSON.stringify(normalized));
      return normalized;
    }

    function resetPlan() {
      box.removeItem(PLAN_KEY);
      return loadPlan();
    }

    function loadPurchase() {
      const raw = box.getItem(PURCHASE_KEY);
      if (!raw) return null;
      try {
        const receipt = JSON.parse(raw);
        if (!receipt || receipt.productId !== catalog.PRODUCT.id) return null;
        if (receipt.priceKr !== 60) return null;
        if (typeof receipt.purchasedAt !== 'string') return null;
        return {
          productId: catalog.PRODUCT.id,
          priceKr: 60,
          currency: 'NOK',
          purchasedAt: receipt.purchasedAt,
          note: 'local-only',
        };
      } catch (error) {
        return null;
      }
    }

    function savePurchase() {
      const receipt = {
        productId: catalog.PRODUCT.id,
        priceKr: 60,
        currency: 'NOK',
        purchasedAt: now().toISOString(),
        note: 'local-only',
      };
      box.setItem(PURCHASE_KEY, JSON.stringify(receipt));
      return receipt;
    }

    function clearPurchase() {
      box.removeItem(PURCHASE_KEY);
    }

    function loadProgress() {
      const raw = box.getItem(PROGRESS_KEY);
      if (!raw) return { read: {}, quiz: {} };
      try {
        const parsed = JSON.parse(raw);
        return {
          read: parsed && parsed.read && typeof parsed.read === 'object' ? parsed.read : {},
          quiz: parsed && parsed.quiz && typeof parsed.quiz === 'object' ? parsed.quiz : {},
        };
      } catch (error) {
        return { read: {}, quiz: {} };
      }
    }

    function saveProgress(progress) {
      box.setItem(PROGRESS_KEY, JSON.stringify({
        read: progress.read || {},
        quiz: progress.quiz || {},
      }));
    }

    function markRead(id) {
      const progress = loadProgress();
      progress.read[id] = now().toISOString();
      saveProgress(progress);
      return progress;
    }

    function recordQuiz(id, correct) {
      const progress = loadProgress();
      progress.quiz[id] = correct ? 'right' : 'wrong';
      if (correct) progress.read[id] = now().toISOString();
      saveProgress(progress);
      return progress;
    }

    return {
      loadPlan: loadPlan,
      savePlan: savePlan,
      resetPlan: resetPlan,
      loadPurchase: loadPurchase,
      savePurchase: savePurchase,
      clearPurchase: clearPurchase,
      loadProgress: loadProgress,
      markRead: markRead,
      recordQuiz: recordQuiz,
    };
  }

  return {
    PLAN_KEY: PLAN_KEY,
    PURCHASE_KEY: PURCHASE_KEY,
    PROGRESS_KEY: PROGRESS_KEY,
    createStore: createStore,
    memoryStorage: memoryStorage,
  };
});

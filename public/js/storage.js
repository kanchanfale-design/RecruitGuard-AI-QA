(function exposeRecruitmentStorage(global) {
  const storageKey = 'recruitment-intake.requests.v1';

  function getRecruitmentRequests() {
    const serializedRequests = global.localStorage.getItem(storageKey);

    if (serializedRequests === null) {
      return [];
    }

    try {
      const requests = JSON.parse(serializedRequests);
      if (!Array.isArray(requests)) {
        throw new Error('Saved recruitment requests must be an array.');
      }
      return requests;
    } catch (error) {
      throw new Error('Saved recruitment requests could not be read.', { cause: error });
    }
  }

  function saveRecruitmentRequest(values) {
    const request = {
      ...values,
      id: `REQ-${global.crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    const requests = getRecruitmentRequests();

    requests.unshift(request);
    global.localStorage.setItem(storageKey, JSON.stringify(requests));
    return request;
  }

  global.RecruitmentStorage = Object.freeze({
    getRecruitmentRequests,
    saveRecruitmentRequest,
  });
})(window);

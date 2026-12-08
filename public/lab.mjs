/** 합성 문의를 브라우저 안에서 분류하고 담당자가 확인할 항목을 표시한다. */

/** 문의 텍스트에서 운영 안내 유형을 찾고 판단이 필요한 경우 직원 확인으로 반환한다. */
export function classifyInquiry(text) {
  if (/복용|약|아프|증상|진단|치료|전에 문의/u.test(text)) {
    return {category: '직원 확인', review: true};
  }
  if (/시간|공휴일|언제|문을 여/u.test(text)) return {category: '운영시간', review: false};
  if (/주차|입구|어디|오시는/u.test(text)) return {category: '방문 안내', review: false};
  return {category: '직원 확인', review: true};
}

/** 정해진 합성 예제만 다시 분류하고 표와 필터 상태를 갱신한다. 외부 요청은 발생하지 않는다. */
function mountLab(lab) {
  const seed = JSON.parse(lab.querySelector('[data-sample-data]').textContent);
  const body = lab.querySelector('tbody');
  const run = lab.querySelector('[data-run-example]');
  const filter = lab.querySelector('[data-review-only]');
  const status = lab.querySelector('[data-lab-status]');
  let results = seed;

  /** 현재 필터로 볼 수 있는 결과 행과 작업 상태를 갱신한다. */
  function render() {
    const visible = filter.checked ? results.filter(row => row.review) : results;
    body.replaceChildren(...visible.map(row => {
      const element = document.createElement('tr');
      const header = document.createElement('th');
      header.scope = 'row';
      header.textContent = row.id;
      element.append(header);
      for (const value of [row.text, row.category]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        element.append(cell);
      }
      if (row.review) element.dataset.review = '';
      return element;
    }));
    status.textContent = `${visible.length}건 표시 · 직원 확인 ${results.filter(row => row.review).length}건`;
  }

  run.addEventListener('click', () => {
    results = seed.map(({id, text}) => ({id, text, ...classifyInquiry(text)}));
    render();
    status.textContent = '분류 완료 · ' + status.textContent;
  });
  filter.addEventListener('change', render);
  lab.querySelector('[data-lab-controls]').hidden = false;
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-inquiry-lab]').forEach(mountLab);

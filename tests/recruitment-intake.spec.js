const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

async function fillValidRecruitmentRequest(page) {
  await page.getByTestId('full-name').fill('Alex Morgan');
  await page.getByTestId('email').fill('alex.morgan@example.test');
  await page.getByTestId('position').fill('Quality Engineer');
  await page.getByTestId('job-description').fill('Build reliable recruitment workflows.');
  await page.getByTestId('required-skills').fill('JavaScript, Playwright, testing');
  await page.getByTestId('minimum-salary').fill('80000');
  await page.getByTestId('maximum-salary').fill('110000');
  await page.getByTestId('notice-period').fill('2 weeks');
}

test('shows required-field validation messages', async ({ page }) => {
  await page.getByTestId('submit-request').click();

  await expect(page.getByTestId('error-full-name')).toHaveText('Full name is required.');
  await expect(page.getByTestId('error-email')).toHaveText('Email is required.');
  await expect(page.getByTestId('error-position')).toHaveText('Position is required.');
  await expect(page.getByTestId('error-job-description')).toHaveText('Job description is required.');
  await expect(page.getByTestId('error-required-skills')).toHaveText('Required skills are required.');
  await expect(page.getByTestId('error-minimum-salary')).toHaveText('Minimum salary is required.');
  await expect(page.getByTestId('error-maximum-salary')).toHaveText('Maximum salary is required.');
  await expect(page.getByTestId('error-notice-period')).toHaveText('Notice period is required.');
  await expect(page.getByTestId('saved-requests').locator('li')).toHaveCount(0);
});

test('rejects an invalid email address', async ({ page }) => {
  await fillValidRecruitmentRequest(page);
  await page.getByTestId('email').fill('not-an-email');
  await page.getByTestId('submit-request').click();

  await expect(page.getByTestId('error-email')).toHaveText('Enter a valid email address.');
  await expect(page.getByTestId('saved-requests').locator('li')).toHaveCount(0);
});

test('rejects a minimum salary greater than the maximum salary', async ({ page }) => {
  await fillValidRecruitmentRequest(page);
  await page.getByTestId('minimum-salary').fill('120000');
  await page.getByTestId('maximum-salary').fill('110000');
  await page.getByTestId('submit-request').click();

  await expect(page.getByTestId('error-minimum-salary')).toHaveText('Minimum salary must not exceed maximum salary.');
  await expect(page.getByTestId('error-maximum-salary')).toHaveText('Maximum salary must be at least the minimum salary.');
  await expect(page.getByTestId('saved-requests').locator('li')).toHaveCount(0);
});

test('submits a valid request with a unique ID and saves it locally', async ({ page }) => {
  await fillValidRecruitmentRequest(page);
  await page.getByTestId('submit-request').click();

  const confirmation = page.getByTestId('form-status');
  await expect(confirmation).toContainText('Recruitment request submitted successfully.');
  const firstRequestId = (await confirmation.textContent()).match(/REQ-[\da-f-]+/i)?.[0];
  expect(firstRequestId).toBeTruthy();
  await expect(page.getByTestId('saved-requests').getByRole('listitem')).toHaveCount(1);
  await expect(page.getByTestId('saved-requests')).toContainText('Quality Engineer');

  const savedRequests = await page.evaluate(() => JSON.parse(localStorage.getItem('recruitment-intake.requests.v1')));
  expect(savedRequests).toHaveLength(1);
  expect(savedRequests[0]).toMatchObject({
    id: firstRequestId,
    fullName: 'Alex Morgan',
    email: 'alex.morgan@example.test',
    position: 'Quality Engineer',
    minimumSalary: 80000,
    maximumSalary: 110000,
  });

  await fillValidRecruitmentRequest(page);
  await page.getByTestId('submit-request').click();
  const secondRequestId = (await page.getByTestId('form-status').textContent()).match(/REQ-[\da-f-]+/i)?.[0];
  expect(secondRequestId).toBeTruthy();
  expect(secondRequestId).not.toBe(firstRequestId);
  await expect(page.getByTestId('saved-requests').getByRole('listitem')).toHaveCount(2);
});

// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://www.coral.ru/?openCoralBonus=1"}

import {beforeEach, describe, expect, it, vi} from 'vitest';
import {requestCardActivation} from '@/card-activation/card-activation';

vi.mock('@/card-activation/card-activation', () => ({requestCardActivation: vi.fn()}));
vi.mock('@/shared/runtime/mount-when-available', () => ({mountWhenAvailable: vi.fn()}));

describe('ссылка CoralBonus на главной', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        document.body.replaceChildren();
        window.history.replaceState(null, '', '/?openCoralBonus=1');
    });

    it.each([
        '<a href="https://www.coral.ru/?openCoralBonus=1"><span>Карта</span></a>',
        '<a id="kotofey-link" href="/club/"><span>Карта</span></a>',
        '<a id="kotofey-link"><span>Карта</span></a>',
    ])('открывает оформление только по клику, сохраняя URL — %s', async (markup) => {
        await import('./main');
        expect(requestCardActivation).not.toHaveBeenCalled();

        window.history.replaceState(null, '', '/?utm_source=test#offers');
        const url = window.location.href;
        document.body.innerHTML = markup;
        const click = new MouseEvent('click', {bubbles: true, cancelable: true});
        document.querySelector('span')!.dispatchEvent(click);

        expect(click.defaultPrevented).toBe(true);
        expect(requestCardActivation).toHaveBeenCalledOnce();
        expect(window.location.href).toBe(url);
    });

    it.each([
        ['/', '/?openCoralBonus=0'],
        ['/', '/?utm_source=test'],
        ['/', '/club/?openCoralBonus=1'],
        ['/', 'https://example.org/?openCoralBonus=1'],
        ['/club/', '/?openCoralBonus=1'],
    ])('сохраняет обычный переход со страницы %s по ссылке %s', async (page, href) => {
        await import('./main');
        window.history.replaceState(null, '', page);
        const link = document.createElement('a');
        link.href = href;
        document.body.append(link);
        const click = new MouseEvent('click', {bubbles: true, cancelable: true});
        // Останавливаем навигацию jsdom после проверки обработчика приложения.
        let intercepted = false;
        document.addEventListener('click', (event) => {
            intercepted = event.defaultPrevented;
            event.preventDefault();
        }, {once: true});
        link.dispatchEvent(click);

        expect(intercepted).toBe(false);
        expect(requestCardActivation).not.toHaveBeenCalled();
    });
});

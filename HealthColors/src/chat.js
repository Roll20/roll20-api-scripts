import { SCRIPT_NAME, VERSION } from './constants.js';

/**
 * Sends a styled whisper message to the GM.
 *
 * @param {string} text - Message content (HTML allowed) to display in the message body.
 */
export function gmWhisper(text) {
  const outerStyle = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 1px #707070',
    'margin:0px auto',
    'border:1px solid #000',
    'overflow:hidden',
  ].join(';');
  const headerStyle = [
    'background-color:#2e5d78',
    'color:#fff',
    'text-align:center',
    'font-weight:bold',
    'font-size:10pt',
    'padding:4px 8px',
    'letter-spacing:0.5px',
  ].join(';');
  const bodyStyle = [
    'background-image:-webkit-linear-gradient(-45deg,#a7c7dc 0%,#85b2d3 100%)',
    'color:#000',
    'text-align:center',
    'padding:3px 4px',
  ].join(';');
  sendChat(
    SCRIPT_NAME,
    `/w GM <div style='${outerStyle}'><div style='${headerStyle}'>${SCRIPT_NAME} v${VERSION}</div><div style='${bodyStyle}'>${text}</div></div>`,
  );
}
/**
 * Builds a styled Roll20 chat button anchor element.
 *
 * @param {string} label           - Button label text.
 * @param {string} href            - Roll20 API command (e.g. '!aura on').
 * @param {string} [extraStyle=''] - Additional inline CSS to append to the base style.
 * @returns {string} An HTML anchor string ready for sendChat.
 */
export function makeBtn(label, href, extraStyle = '') {
  const base = [
    'padding-top:1px',
    'text-align:center',
    'font-size:9pt',
    'width:48px',
    'height:14px',
    'border:1px solid black',
    'margin:1px',
    'background-color:#6FAEC7',
    'border-radius:4px',
    'box-shadow:1px 1px 1px #707070',
  ].join(';');
  return `<a style="${base};${extraStyle}" href="${href}">${label}</a>`;
}

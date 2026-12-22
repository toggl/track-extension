/**
 * @name Miro
 * @urlAlias miro.com
 * @urlRegex *://*.miro.com/*
 */
'use strict'
/* global togglbutton, $, createTag */

// Board page: timer button next to the board name
togglbutton.render(
  '[data-testid="board-title"]:not(.toggl)',
  { observe: true },
  (elem) => {
    // Miro can re-render the title without its `toggl` class
    const existing = elem.parentElement.querySelector(
      '.toggl-button-miro-wrapper',
    )
    if (existing) return

    const link = togglbutton.createTimerLink({
      className: 'miro',
      description: getBoardName,
      buttonType: 'minimal',
    })

    const wrapper = createTag('div', 'toggl-button-miro-wrapper')
    wrapper.appendChild(link)
    elem.after(wrapper)
  },
)

function getBoardName() {
  // The button also holds a hidden copy of the name, so read only the visible one
  const name = $('[data-testid="board-title__container"] > span')
  return name ? name.textContent.trim() : ''
}

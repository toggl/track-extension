/**
 * @name Taskade
 * @urlAlias taskade.com
 * @urlRegex *://*.taskade.com/*
 */
'use strict'
/* global togglbutton, $, createTag */

// Project page header (list, board and the other views)
togglbutton.render(
  '.project-title-wrapper:not(.toggl)',
  { observe: true },
  (elem) => {
    // The app can re-render the header without its `toggl` class
    if (elem.querySelector('.toggl-button')) return

    const projectName = () => getEditorText(elem)

    const link = togglbutton.createTimerLink({
      className: 'taskade-project',
      description: projectName,
      projectName: projectName,
    })

    const wrapper = createTag('div', 'toggl-button-taskade-wrapper')
    wrapper.appendChild(link)
    elem.appendChild(wrapper)
  },
)

// Task rows (list view) and cards (board view)
togglbutton.render(
  '[data-node-id] .title .right-side:not(.toggl)',
  { observe: true },
  (elem) => {
    if (elem.querySelector('.toggl-button')) return

    const title = elem.closest('.title')
    const description = () => getEditorText(title)
    const projectName = () => getEditorText($('.project-title'))

    const link = togglbutton.createTimerLink({
      className: 'taskade-task',
      description: description,
      projectName: projectName,
      buttonType: 'minimal',
    })

    elem.prepend(link)
  },
)

function getEditorText(elem) {
  const editor = elem ? elem.querySelector('[data-slate-editor]') : null
  return editor ? editor.textContent.trim() : ''
}

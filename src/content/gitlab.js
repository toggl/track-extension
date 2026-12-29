/**
 * @name Gitlab
 * @urlAlias gitlab.com
 * @urlRegex *://gitlab.com/*
 */
'use strict'

// Render on issue page
togglbutton.render(
  'span[data-testid="work-item-created"]:not(.toggl)',
  { observe: true },
  function (elem) {
    const prefix = [getId()]
      .filter(Boolean)
      .map(function (id) {
        return '#' + id
      })
      .join('')

    const title = document
      .querySelector('[data-testid="work-item-title"]')
      .textContent.trim()

    const description = [prefix, title].filter(Boolean).join(' ')

    if (elem) {
      const link = togglbutton.createTimerLink({
        className: 'gitlab',
        description: description,
        tags: tagsSelector,
        projectName: getProjectSelector,
      })

      elem.parentElement.appendChild(link)
    }
  },
)

// Render on merge request page
togglbutton.render(
  '.detail-page-description:not(.toggl)',
  { observe: true },
  function (elem) {
    console.log('elem', elem)
    const prefix = [getId()]
      .filter(Boolean)
      .map(function (id) {
        return 'MR' + id + '::'
      })
      .join('')

    const title = document
      .querySelector('[data-testid="title-content"]')
      .textContent.trim()

    const description = [prefix, title].filter(Boolean).join(' ')

    if (elem) {
      const link = togglbutton.createTimerLink({
        className: 'gitlab',
        description: description,
        tags: tagsSelector,
        projectName: getProjectSelector,
      })

      elem.appendChild(link)
    }
  },
)

function getId() {
  // GitLab's work-items rollout serves issue pages via WorkItemsController,
  // whose route param is :iid (not :id), so the body's data-page-type-id is
  // empty and the issue number disappears from the description.
  const match = window.location.pathname.match(
    /\/-\/(issues|work_items|merge_requests)\/(\d+)/,
  )
  if (match) return match[2]
  return document.querySelector('body')?.getAttribute('data-page-type-id') ?? ''
}

function getProjectSelector() {
  const link = document.querySelector('a[data-track-label="project_overview"]')
  // GitLab does not render the label while the sidebar is collapsed.
  const label = link?.querySelector('[data-testid="nav-item-link-label"]')
  const name = label ? label.textContent : link?.getAttribute('aria-label')

  return name ? name.trim() : ''
}

function tagsSelector() {
  const nodeList = document.querySelectorAll(
    '[data-testid="selected-label-content"] span.gl-label-text',
  )

  if (!nodeList) {
    return []
  }

  const tags = []

  for (const node of Object.values(nodeList)) {
    const tagName = node.textContent.trim()

    if (!tags.includes(tagName)) {
      tags.push(tagName)
    }
  }

  return tags
}

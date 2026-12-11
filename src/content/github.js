/**
 * @name Github
 * @urlAlias github.com
 * @urlRegex *://github.com/*
 */
'use strict'

// Build an owner/repo tag from a GitHub path like /owner/repo/issues/1.
// Project boards live at /orgs|users/... and don't map to a single repo.
const repoTag = (pathname) => {
  const [, owner, repo] = pathname.split('/')
  return owner && repo && owner !== 'orgs' && owner !== 'users'
    ? [`${owner}/${repo}`]
    : []
}

// Issue and PR pages live at /owner/repo/...
const getRepoTags = () => repoTag(window.location.pathname)

// Project cards can hold issues from any repo, so read it from the card's issue link
const getCardRepoTags = (scope) => {
  const link = scope.querySelector('a[href*="/issues/"], a[href*="/pull/"]')
  return link ? repoTag(new URL(link.href).pathname) : []
}

// We need it to get the issue name, the tag value is being changed dynamically
const getPaneDescription = async (elem) => {
  return new Promise((resolve) => {
    const description = setInterval(() => {
      const titleElem = elem.querySelector('#__primerPortalRoot__ bdi')
      const numElem = titleElem.parentElement.lastChild

      if (!!titleElem.textContent) {
        clearInterval(description)
        resolve(`${numElem.textContent} ${titleElem.textContent.trim()}`)
      }
    }, 1000)
  })
}

// Issue and Pull Request Page
togglbutton.render(
  '#partial-discussion-sidebar:not(.toggl)',
  { observe: true },
  function (elem) {
    // Avoid data-component selectors; GitHub keeps renaming them (PH_Title -> Heading)
    const numElem =
      $('[class*="titleSuffix"] .fgColor-muted') ||
      $('h1[data-component="PH_Title"] .fgColor-muted.f1-light') ||
      $('.gh-header-number')
    const titleElem =
      $('h1 [class*="markdownTitle"]') ||
      $('h1 .markdown-title') ||
      $('h1[data-component="PH_Title"] .markdown-title') ||
      $('.js-issue-title')
    // New GitHub PR pages no longer have a repo name element in the header;
    // extract from the URL path instead (e.g. /owner/repo/...)
    const projectElem = $('h1.public strong a, h1.private strong a')
    const projectName = projectElem
      ? projectElem.textContent
      : (window.location.pathname.split('/')[2] || null)
    const existingTag = $('.discussion-sidebar-item.toggl')

    // Check for existing tag, create a new one if one doesn't exist or is not the first one
    // We want button to be the first one because it looks different from the other sidebar items
    // and looks very weird between them.

    if (existingTag) {
      if (existingTag.parentNode.firstChild.classList.contains('toggl')) {
        return
      }
      existingTag.parentNode.removeChild(existingTag)
    }

    if (!titleElem) {
      return
    }

    let description = titleElem.textContent.trim()
    const prNumber = numElem && numElem.textContent.match(/#\d+/)
    if (prNumber) {
      description = prNumber[0] + ' ' + description
    }

    const div = document.createElement('div')
    div.classList.add('discussion-sidebar-item', 'toggl')

    const link = togglbutton.createTimerLink({
      className: 'github',
      description: description,
      projectName: projectName,
      tags: getRepoTags,
    })

    div.appendChild(link)
    elem.prepend(div)
  },
)

// Pull Request Overview page (Feature Preview "New Pull Requests Overview")
togglbutton.render(
  '[data-testid="sticky-sidebar"]:not(.toggl)',
  { observe: true },
  function (elem) {
    const prNumber = window.location.pathname.match(/\/pull\/(\d+)/)
    if (!prNumber || elem.querySelector('.toggl-button')) {
      return
    }

    const getDescription = () => {
      const titleElem = $('h1 [class*="markdownTitle"]')
      const title = titleElem ? titleElem.textContent.trim() : ''
      return `#${prNumber[1]} ${title}`.trim()
    }

    const section = document.createElement('section')
    section.classList.add('toggl')

    const link = togglbutton.createTimerLink({
      className: 'github',
      description: getDescription,
      projectName: window.location.pathname.split('/')[2] || null,
      tags: getRepoTags,
    })

    section.appendChild(link)
    elem.prepend(section)
  },
)

// Issue Beta
togglbutton.render(
  '[data-testid="issue-viewer-metadata-container"]:not(.toggl)',
  { observe: true },
  function (elem) {
    // This is needed as for this case it will enter in the "Project Page side pane" case.
    if ($('[data-testid="side-panel-focus-target"]')) {
      return
    }

    const titleElem = $('[data-testid="issue-title"]')
    const projectElem = $('[data-testid="project-title"]')
    const existingTag = $('.discussion-sidebar-item.toggl')

    const numElem = titleElem.parentElement.querySelector('span')

    if (existingTag) {
      if (existingTag.parentNode.firstChild.classList.contains('toggl')) {
        return
      }
      existingTag.parentNode.removeChild(existingTag)
    }

    let description = titleElem.textContent

    // The span also contains the "Edit issue title" button for users with
    // write access, so extract only the issue number from it
    const issueNumber = numElem && numElem.textContent.match(/#\d+/)
    if (issueNumber) {
      description = issueNumber[0] + ' ' + description.trim()
    }

    const elementOfBase = document.querySelector(
      '[data-testid="sidebar-section"]',
    )

    const div = document.createElement('div')
    div.className = elementOfBase.className
    div.classList.add('discussion-sidebar-item', 'toggl')
    div.style.paddingLeft = '8px'
    div.style.paddingRight = '8px'

    const link = togglbutton.createTimerLink({
      className: 'github',
      description: description,
      projectName: projectElem && projectElem.textContent,
      tags: getRepoTags,
    })

    div.appendChild(link)
    elem.prepend(div)
  },
)

// Project Page side pane
togglbutton.render(
  'div[role="dialog"]:not(.toggl)',
  { observe: true },
  async function (elem) {
    const projectElem = document.querySelector("div[role='navigation'] h1")

    const description = await getPaneDescription(elem)
    const targetParent = document.querySelector(
      "div[data-testid='issue-viewer-metadata-container']",
    )
    const targetChildSection =
      targetParent &&
      targetParent.querySelector("div[data-testid='sidebar-section']")

    if (targetChildSection === null) {
      return
    }

    const div = document.createElement('div')
    div.className = targetChildSection.className
    div.style.paddingLeft = '8px'

    const link = togglbutton.createTimerLink({
      className: 'github',
      description: description,
      projectName: projectElem ? projectElem.textContent.trim() : '',
      tags: getCardRepoTags(elem),
    })

    div.appendChild(link)
    targetParent.prepend(div)
  },
)

// Project Page
togglbutton.render(
  '.js-project-card-details .js-comment:not(.toggl)',
  { observe: true },
  function (elem) {
    const getDescription = () => {
      const titleElem = $('.js-issue-title')

      if (!titleElem) {
        return ''
      }
      const issueNumberElem = $('.js-issue-title + span')
      const issueTitle = titleElem.textContent.trim()

      // Check if the text starts with a '#' followed by digits, indicating an issue number
      if (issueNumberElem && /^#\d+/.test(issueNumberElem.textContent)) {
        return issueNumberElem.textContent.trim() + ' ' + issueTitle
      }

      return issueTitle
    }

    const projectElem = $('h1.public strong a, h1.private strong a')

    const link = togglbutton.createTimerLink({
      className: 'github',
      description: getDescription,
      projectName: projectElem && projectElem.textContent,
      tags: getCardRepoTags(elem),
    })

    const wrapper = createTag(
      'div',
      'discussion-sidebar-item js-discussion-sidebar-item',
    )
    wrapper.appendChild(link)

    const target = $('.discussion-sidebar-item')
    target.parentNode.insertBefore(wrapper, target)
  },
)

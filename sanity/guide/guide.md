# MIT LCAU — Website Editing Guide

A guide to editing the LCAU website in the Studio: every section of the Content list, what each field does on the live site, and what to check when something doesn't show up.

The pictures are of the site. The part a picture is about is outlined in pink, and numbered outlines match the numbered list under it. Where nothing on the site uses a field yet, the picture shows example content made for this guide, like "Example Lecture".

Last updated 10 December 2026.

## Contents

1. [Getting around the Studio](#1-getting-around-the-studio)
2. [Things that work the same everywhere](#2-things-that-work-the-same-everywhere)
3. [Homepage and other pages](#3-homepage-and-other-pages)
4. [People](#4-people)
5. [Events](#5-events)
6. [Research](#6-research)
7. [Education](#7-education)
8. [News](#8-news)
9. [Opportunities](#9-opportunities)
10. [Collaborations](#10-collaborations)
11. [Grants](#11-grants)
12. [Modules](#12-modules)
13. [Site Settings: menu, footer and sharing](#13-site-settings-menu-footer-and-sharing)
14. [Images, video, alt text and captions](#14-images-video-alt-text-and-captions)
15. [Search and sharing](#15-search-and-sharing)
16. [Why isn't it showing up?](#16-why-isnt-it-showing-up)

## 1. Getting around the Studio

The Studio lives at `mit-lcau.sanity.studio`. Sign in with the Sanity account you were invited with. The tabs along the top are:

| Tab           | What it's for                                                                        |
| ------------- | ------------------------------------------------------------------------------------ |
| **Structure** | All the site's content, in the Content list described below. Most work happens here. |
| **Media**     | Every uploaded image and file, with its alt text.                                    |
| **Vision**    | A query tool for developers. You can ignore it.                                      |
| **Guide**     | This guide.                                                                          |

The Content list in **Structure** follows the site's menu. Each section opens with its landing pages, the fixed pages at the top of that part of the site, then a divider, then the documents listed there:

| Item               | Landing pages                                | Documents                                            |
| ------------------ | -------------------------------------------- | ---------------------------------------------------- |
| **Pages**          | Home                                         | All other pages, e.g. About, Mission, Privacy        |
| **People**         | People Landing                               | All People, Roles                                    |
| **Events**         | Events Landing, Events Archive               | All Events, Event Types                              |
| **Research**       | Research Landing, Research Index             | All Research, Exhibitions, Themes, Fields            |
| **Education**      | Education Landing                            | Education Pages, Courses                             |
| **News**           | News Landing                                 | All News, News Types                                 |
| **Opportunities**  | (they list on the About page)                | Opportunities                                        |
| **Collaborations** | Collaborations Landing, Case Studies Landing | Case Studies                                         |
| **Grants**         | Grants Landing                               | All Grants                                           |
| **Site Settings**  | —                                            | The menu, footer, Explore links and sharing defaults |

Lists can be sorted from the menu at the top of each one, e.g. events by date or people by Sort Name.

## 2. Things that work the same everywhere

### Publishing

Your changes save as a draft as you type, but nothing changes on the live site until you press **Publish** at the bottom of the document. Once published, the change shows on the site within about a minute. To throw away unpublished changes, use the menu beside Publish and choose **Discard changes**.

A document that's never been published doesn't exist on the site at all: lists, cards, search and links to it leave it out.

### Previewing before you publish

To see unpublished changes on the site, open the menu beside **Publish** and choose **Open preview**. The page opens in a new tab with your changes, under a yellow bar that says "Preview: showing unpublished changes". **Exit preview** in the bar goes to the published page. Reload the preview to see newer changes.

The preview's address works for anyone, so you can send it to someone to review. Its links lead out of preview, back to the published site. Search results in preview are from the published site. A document needs a slug before it can be previewed; a grant previews on the Grants page, and Site Settings on the homepage.

The landing pages and Site Settings are fixed documents. They can be edited and published, but not deleted, duplicated or unpublished, and their slugs can't change, because the pages under them depend on them (`/people/jane-doe` is under People's `people`).

### Title and Slug

Most documents start with a **Title**, used as the page heading, on cards and in lists. The **Slug** under it is the last part of the page's address, e.g. `fluvial-futures` in `/research/exhibitions/fluvial-futures`. Press **Generate** to make it from the title.

Change a slug carefully once a page is live: the old address stops working, and links to it from elsewhere on the web break. Links within the site follow the change on their own.

A few slugs are taken, and the Studio says so: `all` for events and research (the Events Archive and Research Index), `exhibitions` for research, `courses` for education pages, and `search` for pages.

### Links

Wherever you can add a link (menu items, buttons, footer links, links inside text) you choose a **Link Type**:

- **Internal** links to a page on the site: pick a page, person, event, research project, exhibition, course, education page, news post, opportunity or case study. Grants can't be picked, since they have no page; link to the Grants landing instead.
- **Section or Filter**, under an internal link, is optional and is added to the end of its address: a section of the page, like `#contact`, or a filter, like `?type=courses` on the Research Index. Open the page on the site, set it up the way you want, and copy what follows the page's address from the browser.
- **External** links to a full web address, which opens in a new tab. It also takes `mailto:` and `tel:` addresses.
- **File**, where offered (buttons and footer links), links to an uploaded file such as a PDF, which opens in a new tab.
- **None**, where offered, removes the link.

### Text

There are two kinds of text field:

- **Formatted text** (bios, module text, introductions) has paragraphs, **Heading** subheadings, bullet and numbered lists, bold, italic and links.
- **Lines of text** (Contact, footer columns, Names) is just lines and links. Each line shows on its own line on the site, and an empty line leaves a gap. In Contact, **Shift+Enter** starts a new line without a gap.

### Excerpts and images on cards

Most documents have an **Excerpt**, the short description on cards and in lists, and an **Image**, cropped to 3:2 for cards around its hotspot (see [section 14](#14-images-video-alt-text-and-captions)).

![An event's card on the homepage, its parts numbered](/static/guide/card.jpg)

1. The tag: what kind of thing it is. Each kind has its own colour: events and exhibitions orange, news brown, research grey, courses pink and grants blue.
2. The **Image**, cropped to 3:2.
3. The **Title**.
4. The **Excerpt**. The large cards on the homepage show it; smaller cards, like those in the Research Index, show the date or year instead. An event with no excerpt shows its date here.

### Modules

Pages and most documents are built from **modules** in their **Content** field: blocks of content stacked in order, e.g. a Text, then a Gallery, then Details. Add one with **Add item** at the bottom of the field, and drag the handle on the left to reorder. Each type is described in [section 12](#12-modules).

### "On this page"

Documents with modules have a **Show "On this page"** switch. When it's on, the page lists links to its sections under the logo. Each module then has a **List in "On this page"** switch at the bottom, on to start, and while it's on, an **"On this page" Label** to call it something shorter there. Left empty, the label is the module's heading; a module with neither isn't listed, so give a heading-less module like an opening gallery a label (e.g. "Overview"), or turn its switch off. A page with an Introduction can list it too, under its **Introduction's "On this page" Label**.

![The PhD Program page's "On this page" list, linking to its Information section](/static/guide/on-this-page.jpg)

1. "On this page", under the logo. It stays in view as the page scrolls, and the section in view is purple.
2. A module's link: its **"On this page" Label**, or else its heading.
3. The module it goes to.

### Buttons and Notes

Many places offer a **Note**, a line of purple text, over **Buttons**, a row of links, e.g. "Explore all research, exhibitions and sponsored courses." over **Visit Index**. Both are optional.

![The top of the Research Landing, its parts numbered](/static/guide/intro-note-buttons.jpg)

1. The **Headline**.
2. The **Introduction**.
3. The **Note**.
4. The **Buttons**.

### SEO

Most documents end with a collapsed **SEO** section. Every field in it is optional. See [section 15](#15-search-and-sharing).

## 3. Homepage and other pages

### Homepage

**Pages → Home.** The homepage is the large logo over full-screen images, then a feed of cards.

- **Hero Slides** are the full-screen images, in order. Each one's caption shows along the bottom.
- **Featured** puts events, news, research, exhibitions, courses or grants first in the feed, in this order.
- After them come the latest of everything else, up to 24 cards in all: upcoming events and exhibitions yet to open first, soonest first, then the rest, newest first. Grants show until they close. You don't need to do anything to add a new post or event; publishing it is enough.

![The homepage's first screen](/static/guide/homepage-hero.jpg)

1. A **Hero Slide**. Clicking the left or right half of the screen goes back or forward.
2. Its **Caption**, after its place in the slides ("1 of 6").

### Landing pages

Each landing page sits at the top of its section in the Content list. What they hold differs, because some only list documents:

- **People Landing**, **Events Landing**, **Events Archive**, **Research Index** and **News Landing** have a Headline and the settings for their list (filters, featured posts), described in each section below.
- **Research Landing** has a Headline, Introduction and buttons over the latest research, exhibitions and courses, which fill in on their own.
- **Education**, **Collaborations**, **Case Studies** and **Grants** landings are built from modules like any other page.

### Other pages

**Pages → All other pages** holds one-off pages like About, Mission or the Privacy Statement, at `/` plus their slug. A page has:

- **Headline**, the large heading at the top, e.g. "About LCAU", and a **Subtitle** under it, e.g. "Last updated on October 14, 2026". Both are optional.
- **Introduction**, the large text under the headline, with its Note and Buttons under it. The Note and Buttons only show on the site when there's an Introduction. (See the picture under [Buttons and Notes](#buttons-and-notes).)
- **Content**, its modules.

![The top of the Privacy Statement](/static/guide/headline-subtitle.jpg)

1. The **Headline**.
2. The **Subtitle**.

A new page doesn't appear in the menu until it's added there, in [Site Settings](#13-site-settings-menu-footer-and-sharing).

## 4. People

**People → All People.** One document per person, at `/people/` plus their slug. Each has:

- **Name**, and **Sort Name** for how they're alphabetized, e.g. "Sánchez de Madariaga, Inés". Left empty, they sort by their last word: "Sarah Williams" as "Williams, Sarah".
- **Roles**, at least one. Their card's tag is the first, or the one a list is of, e.g. "SPURS Team" on the SPURS page.
- **Positions**, e.g. "Faculty Director", one per line in the list.
- **Photo**, required: square on cards, 3:2 on their page.
- **Bio**, **Contact** (under the photo, e.g. their office and email) and **Links**, e.g. Google Scholar.

![A person's page, its parts numbered](/static/guide/person-page.jpg)

1. **Name**.
2. **Positions**.
3. **Roles**.
4. **Photo**, 3:2 here.
5. **Bio**.
6. **Contact**.
7. **Links**.

![A person's card on the People page](/static/guide/person-card.jpg)

1. Their first role, or the role the list is of.
2. **Photo**, square here.
3. **Name**.
4. **Positions**, separated by semicolons.

What they're part of lists on their page on its own, under Related Research, Courses, Exhibitions, Events and News: add the person to the **People** field of a project, course, exhibition, event or news post. Exhibitions, events and news show the newest four.

**People → Roles** are the labels people are filtered by. Each has a **Title**, for one person ("PhD Student"), and a **Plural Title** for filters and tabs ("PhD Students"), if it's different.

**People Landing** lists everyone, with a search and Role filters. Its **Role Filters** are the buttons above them, in order; roles with no one yet are left out.

## 5. Events

**Events → All Events.** One document per event, at `/events/` plus its slug. Each has:

- **Title**, and a **Subtitle**, e.g. "Lecture Series — Sara Bronin", shown on its page only.
- **Type**, e.g. Lecture: its tag, and the filter it's under. Types are under **Events → Event Types**.
- **When and Where**: **Starts** and **Ends** (date and time, in Cambridge time), **Location**, **Attendance** (e.g. "Free, RSVP Required") and **RSVP URL**, where the RSVP button goes.
- **Excerpt** for the homepage card, which shows the date when it's empty, and **Image**.
- **Content**, its modules, e.g. a Video module for the recording afterwards.
- **People**, its speakers and hosts: their cards show under the event's content, and the event lists under Related Events on each person's page.
- **Related Exhibition**, if it's part of one, e.g. its opening. Its card shows under the event's content.
- **Related Research**: under the event, and the event lists under Related Events on each project's page.
- **Related Events** at the bottom of its page. Left empty, the next upcoming events show.

News posts that pick the event in their **Events** field list under Related News on its page, the newest four.

An event is **upcoming** until it ends (with no end time, until the end of its day), then **past**, by itself: once it's over, the RSVP button disappears, Attendance reads "This event has ended.", and the menu shows it under Past Events instead of Upcoming.

![The top of an upcoming event's page](/static/guide/event-header.jpg)

1. **Title**.
2. **Subtitle**.
3. **Type**, with an "Upcoming" tag under it until the event is over.
4. **Starts** and **Ends**.
5. **Location**, when it's filled in.
6. **Attendance**, with the RSVP button under it, which goes to the **RSVP URL**.

![The same part of a past event's page](/static/guide/event-header-past.jpg)

1. Once the event is over, Attendance reads "This event has ended." and the RSVP button is gone.

![The same event's Related Exhibition, under its content](/static/guide/event-related-exhibition.jpg)

**Events Landing** lists what's coming up, soonest first, the latest past events and a calendar. It has only a Headline.

**Events Archive** (`/events/all`, "Past Events" in the menu) lists every event, newest first, with a search and Type filters. Its **Type Filters** are the buttons, in order; left empty, every type shows A–Z.

## 6. Research

The Research section holds three kinds of document, all listed together in the Research Index:

- **All Research**: projects, at `/research/` plus the slug.
- **Exhibitions**, at `/research/exhibitions/` plus the slug.
- **Courses**, the sponsored courses, are under [Education](#7-education) but list here too.

A project has a **Year**, an exhibition **Opens** and **Closes** dates (and **Dates, as Text** to show instead, e.g. "2023" when the days aren't known; the real dates still sort it), plus a **Location**. Both have:

- **Subtitle**, **Excerpt** and **Image**.
- **Themes** and **Fields**, the Index's filters. A project's first theme shows on its card beside the year, e.g. "2025, Cities Initiative"; fields show as tags at the top of its page. Themes and Fields are their own lists in this section.
- **People**: lists the project or exhibition on each person's page. An exhibition also shows them, under its content.
- **Content**, with "On this page" on to start.
- **Related Research** at the end of the page. On a project, up to four; left empty, the latest show, starting with those that share a theme. On an exhibition, it's left out when empty.

A project's page also lists, newest four each, the events that pick it in their **Related Research** and the news posts that pick it in their **Research**.

![The top of a project's page](/static/guide/research-page.jpg)

1. **Title**.
2. **Subtitle**.
3. The **Year**, then its kind and its **Fields** as tags.

**Research Landing** has a Headline, Introduction and buttons over the latest six projects, six exhibitions and three courses, which fill in on their own.

![A project's card in the Research Index](/static/guide/research-card.jpg)

1. The tag: Research, Exhibition or Course.
2. **Image**.
3. **Title**.
4. **Year** and the first of its **Themes**. An exhibition shows its dates here, and a course its Course Year.

**Research Index** (`/research/all`) lists everything, newest first, with a search and Theme and Field filters. Its **Theme Filters** and **Field Filters** set the choices, in order; left empty, every one shows A–Z. Link to a filtered Index with a link's Section or Filter, e.g. `?type=courses`.

![The Research Index's controls](/static/guide/research-index.jpg)

1. **Type**: research, exhibitions or courses. This is what `?type=courses` sets.
2. **Filters**: a menu each for Year, Theme and Field. A menu with nothing to choose from is left out.
3. The search.

## 7. Education

**Education → Education Pages** are the programs under Education, like the PhD Program or SPURS, at `/education/` plus the slug. Each is a Title, Subtitle and modules.

**Education → Courses** are the sponsored courses, at `/education/courses/` plus the slug. Each has a **Course Year**, Themes and Fields, People, an Excerpt, Image and modules, and lists in the Research Index alongside research and exhibitions. The year and fields show on its card and in the Index, not on the course's own page.

**Education Landing** is built from modules.

## 8. News

**News → All News.** One post per document, at `/news/` plus its slug. Each has:

- **Date**, which orders the news, newest first.
- **Type**, e.g. Project Feature. Types are under **News → News Types**.
- **Excerpt**, required: the description in All News and search results.
- **Image**, and **Content**, its modules.
- **People**, **Research** and **Events** the post is about. Each shows under the post's content, and the post lists under Related News on their pages.
- **Related News**, up to three at the bottom of the page. Any left empty fill with the latest of the same type, then the latest of all.

**News Landing** lists every post, newest first, twelve to a page. Its **Featured News**, up to three, show above All News on the first page, in order; they're listed under All News too.

## 9. Opportunities

**Opportunities** are jobs and positions, each with a page at `/about/opportunities/` plus its slug. They list on the About page, newest first, wherever it has an **Opportunities** module, while **Open** is on.

Each has an **Excerpt** for that list; **At the Top**: **Term** (e.g. "1-Year Appointment"), **Hiring Range**, **Posted On** and **Deadline** (text, e.g. "Rolling applications until filled."); an **Application URL** for both Apply buttons; and **Description**, **Details** and **How to Apply**.

![The top of an opportunity's page](/static/guide/opportunity-page.jpg)

1. **Title**.
2. **Term**.
3. **Hiring Range**.
4. **Posted On**.
5. **Deadline**, with the first Apply button under it, which goes to the **Application URL**.

![The rest of an opportunity's page](/static/guide/opportunity-body.jpg)

1. **Description**.
2. **Details**.
3. **How to Apply**, with the second Apply button.

Turning **Open** off takes it out of the list, but keeps its page, so links to it still work.

## 10. Collaborations

**Collaborations → Case Studies.** Case studies don't have pages of their own: each is a section of the Case Studies page (`/collaborations/case-studies`), newest first, and its cards link to its section there. Each has:

- **Title**, for cards, and **Partner**, the heading on the Case Studies page and the line under the title on cards.
- **Slug**, made from the Partner: the section's address, e.g. `#city-of-boston`.
- **Date**, for their order. It doesn't show on the site.
- **Image** and **Text**, side by side on the Case Studies page.

![A case study's section of the Case Studies page](/static/guide/case-studies-page.jpg)

1. **Partner**.
2. **Image**.
3. **Text**.

**Collaborations Landing** and **Case Studies Landing** are built from modules. A **Case Studies** module shows three case studies anywhere: the latest, or any picked by hand. Each card links to its case study's section:

![A case study's card](/static/guide/case-study-card.jpg)

1. **Image**.
2. **Title**.
3. **Partner**.

## 11. Grants

**Grants → All Grants.** Grants don't have pages of their own: each is a blue card that opens the grant's own website in a new tab. They show on the Grants page and in the homepage feed, newest first, until they close. Each has:

- **Title**, and **Text** under it on the card.
- **Image**, optional.
- **URL**, required: where to apply or learn more.
- **Posted On**, for its place among the cards, newest first. It doesn't show on the site.
- **Closes On**, the last day it shows, everywhere at once. Leave it empty to show it until it's deleted.

**Grants Landing** is built from modules. Its **Open Calls** module lists every open grant on its own: add a grant under All Grants and it appears there. When every grant has closed, the whole section hides.

## 12. Modules

Every module has an optional **Heading**. With "On this page" on, every module with a heading or a label is listed there unless its switch is off (see [section 2](#on-this-page)).

Each module below is shown where it's used on the site, outlined in pink.

### Text

A column of formatted text, with a Note and Buttons. **Size: Large** is large text across more of the page, like the About page's Mission:

![A Text module, Size: Large, on the About page](/static/guide/module-text-large.jpg)

Over regular text, the **Heading Style** can be large and centered, or small, over the text, as on courses:

![A Text module with a small heading, on a course](/static/guide/module-text-small-heading.jpg)

### Text and Media

Text with one or two images, or a video, **beside** the text (left or right; cropped to 3:2 or its original shape) or **above** it. Two images or a video always go above.

![A Text and Media module on the About page](/static/guide/module-text-media.jpg)

With its image **above** the text:

![A Text and Media module with its image above the text](/static/guide/module-text-media-above.jpg)

**Show Cards Underneath** adds research, exhibitions or courses under it, like Related Research. This one also keeps its image's **Original** shape:

![A Text and Media module with cards underneath, on the Grants page](/static/guide/module-text-media-cards.jpg)

### Video

A YouTube or Vimeo video the full width of the page, like a lecture's recording.

![A Video module with a poster, on an education page](/static/guide/module-video.jpg)

### Gallery

A set of images, as a **Carousel** ("1 of 5") or a **Grid** that opens each image full-screen.

![A Gallery module as a carousel, on the About page](/static/guide/module-gallery.jpg)

![A Gallery module as a grid](/static/guide/module-gallery-grid.jpg)

### Images

One image, or two side by side, uncropped, each with its caption. A landscape image shows wider than a portrait one.

![An Images module with one image, on a course](/static/guide/module-images-one.jpg)

![An Images module with two images, on the same course](/static/guide/module-images-two.jpg)

### Quote

A pull quote and its **Attribution**.

![A Quote module in a news post](/static/guide/module-quote.jpg)

### Details

Groups of small text, each with an optional heading and buttons, like Project Credits, Press & Awards or Team. A button can link to a file, e.g. "Download PDF".

![A Details module with one group, Links, on an event](/static/guide/module-details.jpg)

### Cards

Research, exhibitions or courses: **the latest** of one kind (optionally only those with a theme or field; four to a row, up to 12) or any **picked by hand**, with a Note and Buttons under them.

![A Cards module of the latest courses, on the Education page](/static/guide/module-cards.jpg)

### Case Studies

Three case studies, the latest or picked by hand, each linking to its section of the Case Studies page.

![A Case Studies module](/static/guide/module-case-studies.jpg)

### Accordion

Questions or topics that open to show their text, like an FAQ.

![An Accordion module on the PhD Program page](/static/guide/module-accordion.jpg)

### People

A **Grid** of everyone with a role, or people picked one by one, with text, a Note and Buttons:

![A People module as a grid, on the Education page](/static/guide/module-people-grid.jpg)

Or **Role tabs**, like the About page's: one tab per role, with the first four people in each and a link to People:

![A People module with role tabs, on the About page](/static/guide/module-people-tabs.jpg)

### Names

A long list of names in four columns, one to a line, like Past Scholars. Names can be links.

![A Names module on the Education page](/static/guide/module-names.jpg)

### Opportunities

Every open opportunity, newest first, then a Subheading and text under the list, like "Employment at MIT". The list hides when none are open.

![The Opportunities module on the About page](/static/guide/module-opportunities.jpg)

### Open Calls

Every open grant, newest first. Edit the grants under Grants. The section hides when none are open.

![The Open Calls module on the Grants page](/static/guide/module-open-calls.jpg)

### Columns

Two or three columns of text side by side, each with a heading, like the About page's Contact.

![A Columns module on the About page](/static/guide/module-columns.jpg)

## 13. Site Settings: menu, footer and sharing

**Site Settings** holds what's on every page.

### Main Menu

The sections across the top of every page, in order. Each **Menu Section** has a **Title**, e.g. Events; a **Landing Page**, where the title goes (left empty, the title goes to its first link); and **Links**, the pages listed under it. The menu opens to show every section's links when the pointer is over it:

![The menu, open](/static/guide/main-menu.jpg)

1. A Menu Section's **Title**.
2. Its **Links**.

Closed, the menu shows where you are. A page under a link's address, like a person under People, is shown under that link:

![The closed menu on a person's page](/static/guide/menu-current.jpg)

1. The section, the link the page is under, and the page itself in purple.

### Explore Links

The large links above the footer, like "Our Events". On desktop, hovering one shows its **Description** and **Image**.

![The Explore Links, with the pointer over "Our Events"](/static/guide/explore-links.jpg)

1. The link's **Label**.
2. Its **Description**, on wide screens.
3. Its **Image**, which grows out of the column under the logo.

### Footer

- **Section #1**: the **Newsletter Heading** over the email signup, and a **Links Heading** over **Links**, e.g. social media accounts.
- **Section #2**: a **Heading** (e.g. "Sitemap") over two columns of lines, each line on its own and an empty line for a gap.
- **Section #3**: a **Heading** (desktop only) over **Text** under the MIT logo, e.g. the address, phone number and email.

![The footer, its sections numbered](/static/guide/footer.jpg)

### SEO

The site-wide defaults: the **Site Title** that follows every page's title, as in "About — MIT LCAU", and the **Meta Description** and **Share Image** for pages without their own (see [section 15](#15-search-and-sharing)).

## 14. Images, video, alt text and captions

### Uploading

Drag an image onto an image field, or choose **Select** to pick one already uploaded from the media library.

### Image size

The site makes smaller copies of every image for each screen and serves them in modern formats, so visitors never download the file you upload. What you upload sets the best quality the site can show, so aim for images big enough to look sharp but no bigger:

| Image                | Width (long side)  | File size    |
| -------------------- | ------------------ | ------------ |
| Homepage hero slides | 2,500–3,000 pixels | under 1 MB   |
| Everything else      | 2,000 pixels       | under 500 KB |
| Share images         | 1,200 × 630 pixels | under 300 KB |

Save photographs as **JPG** at about 80% quality; that usually lands well under these sizes. Use **PNG** only for drawings, diagrams and logos with flat colour. Images smaller than these widths are never stretched, so they show smaller or softer on large screens.

Files linked from buttons, such as PDFs, are downloaded as they are, so keep them as small as you can: under 10 MB, and compressed if they're mostly images.

### Hotspot and crop

Cards crop images to 3:2, and people's photos to a square on cards. Click the crop icon on an image to set its **hotspot**, the part that must stay in view, and optionally a **crop**. Images in the Images module and Text and Media's "Original" option aren't cropped.

### Alt text and captions

**Alt text** describes an image for people using screen readers. It's set once per image, in the **Media** tab: open the image there and fill in **Alt text**. Every use of that image on the site then shares it. Describe what's in the image, e.g. "Students pinning up drawings in a review", rather than repeating its caption.

A **Caption** is the line shown with an image, e.g. under a gallery image or along the bottom of a homepage slide. It's set where the image is used, so the same image can have different captions. Cards leave captions out.

### Video

Videos aren't uploaded to the Studio: upload them to YouTube or Vimeo, and paste the address of the video's page into the video field. YouTube and Vimeo compress them and pick the right size for each visitor, so upload the best version you have: **MP4** (H.264) at **1920 × 1080** (1080p) is plenty, and 4K is fine if that's what you have. There's no file size to worry about.

A **Poster Image** shows before it plays, sized like other images (2,000 pixels wide, under 500 KB); left empty, the video's own thumbnail shows.

## 15. Search and sharing

### Site search

The site's search finds people, events, research, exhibitions, courses, news, education pages, case studies, open opportunities, open grants and pages, by their title, excerpt and text. Changes show in search within a minute or two.

### SEO

The **SEO** section at the bottom of most documents sets how a page shows in search engines and when shared. Its title there is always the page's own title, followed by the Site Title from Site Settings. Both fields are optional:

- **Description** is the summary under the title in results. Keep it under about 160 characters. Left empty, the page's excerpt is used, or else Site Settings' Meta Description.
- **Share Image** is the image when the page is shared, cropped to 1200 × 630. Left empty, the page's image is used, or else Site Settings' Share Image.

## 16. Why isn't it showing up?

| What's missing                     | Check                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Any change                         | Is it published? Wait a minute and reload the page.                                                                |
| A new page                         | Has it been added to the Main Menu or linked from somewhere? Pages don't add themselves to the menu.               |
| An event, post or project in lists | Does it have a slug, and a date (an event's Starts, a post's Date, a project's Year, an exhibition's Opens)?       |
| An event under Upcoming            | Has it ended? Check Starts and Ends, in Cambridge time.                                                            |
| A grant                            | Has its Closes On date passed? Does it have a URL?                                                                 |
| An opportunity on the About page   | Is **Open** on? Does the About page have an Opportunities module?                                                  |
| A person on a role's page          | Do they have that role? Is the role among the page's Role Filters or the People module's roles?                    |
| Something on someone's page        | Is the person in the **People** field of the project, course, exhibition, event or post?                           |
| A filter button                    | Filters with nothing in them yet are left out. Is it in the landing page's filters list, if that list isn't empty? |
| A section under "On this page"     | Is "On this page" on? Is the module's **List in "On this page"** on, and does it have a heading or a label?        |
| An image's alt text                | It's set in the **Media** tab, once per image.                                                                     |
| A link                             | Is its Link Type set, and does the page it points to have a slug and exist on the site (not a grant)?              |
| An introduction's Note or Buttons  | Does the Introduction have text? They only show under one.                                                         |

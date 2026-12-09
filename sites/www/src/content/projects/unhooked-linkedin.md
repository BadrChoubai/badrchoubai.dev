---
title: Unhooked for LinkedIn
description: A browser extension that hides the LinkedIn feed and other distractions, so I only use LinkedIn for my job search.
stack: [WebExtensions, JavaScript, CSS, GitHub Actions]
repo: https://github.com/BadrChoubai/unhooked-linkedin
draft: false
---

## Why

I use [Unhook](https://unhook.app/) on YouTube and I'm happy with it. It hides
the recommendations, Shorts and comments, so I see what I went there for and not
much else. I wanted the same thing for LinkedIn.

What bothers me about LinkedIn is that I "need" to have it. I fucking hate
having to use LinkedIn. But everyone has one and nowadays with the advent of
fake applicants and interviewees making their way into the interview process,
employers do need a way to verify that I'm me. So, I have one.

I am searching for internships for summer of 2027, and so I want to use
LinkedIn for job searching and learning new things and nothing else.

The extension I built helps me do that.

## What I've been reading

I've read a lot on how to remove technology from my very tech-focused life:

- _Digital Minimalism_ by Cal Newport
- _Enshittification_ by Cory Doctorow
- _The Anxious Generation_ by Jonathan Haidt

## What it does

Following the _Principles of Digital Minimalism_:

1. Clutter is costly
2. Optimization is important
3. Intentionality is satisfying

Everything is a switch in the toolbar popup:

- **Job search focus:** opening the Home feed takes me to Jobs instead. Focus mode
  goes further and blocks every page except a list of job-search pages: Jobs,
  search, Messaging, profiles, company pages and LinkedIn Learning.
- **Feed:** hides the feed itself, promoted and "Suggested" posts, and reaction
  counts. Promoted sections elsewhere, like "Explore companies that hire for
  your skills" on Jobs, are hidden too.
- **Sidebars and top bar:** hides the news and games sidebar, "People also
  viewed", notification badges and Premium upsells.
- **Daily time limit:** after a set number of minutes, LinkedIn is covered by a
  full-page block until midnight.

## How I built it

I literally opened the Unhook extension for YouTube and thought, "Hmm, I could
probably take this idea and apply it to LinkedIn. Let me ask Claude to build
it." So I did: I gave Claude Code the list of everything Unhook does on YouTube,
and told it what I wanted on LinkedIn: block the home feed and sponsored posts,
and keep me to the things that help with my job search.

Once I started using it, I asked for a couple of changes. Focus mode was
blocking LinkedIn Learning, which I need for courses, so that's allowed now.
And promoted sections like "Explore companies that hire for your skills" on
the Jobs page are hidden too.

It's a Manifest V3 extension with no build step, so the same code runs in
Firefox and Chrome. Pushing a version tag to GitHub has Mozilla sign it, and the
signed add-on is attached to a GitHub release that I install from.

## How it's going

I won't really know until I'm more actively job searching, but I like what I've
seen so far.

The extension is public now, as a beta. I've only been using it on Firefox, so
I have no idea how it works in other browsers. You can get it from the
[releases on GitHub](https://github.com/BadrChoubai/unhooked-linkedin/releases/latest).

---
author: jamison
layout: talk
youtube: eULdnvFR8-o
title: "The More Things Change"
pullquote: "There are possibilities I do not consider because I still have embedded deeply within my soul this idea that this will take a bunch of time."
description: "Software development is changing, and it will keep changing. I think we can still find fulfillment and richness and meaning and employment despite that change."
---

_This is an edited version of [a talk](https://www.youtube.com/watch?v=eULdnvFR8-o) I gave on September 18th, 2026, at the [UtahJS Conference](https://utahjs.com/conference/). I've always wanted to write up my talks and have never pulled it off. Thanks to robots, now I can!_

_I used AI to research and find sources for the talk, but wrote all the words myself. AI helped with the slides._

# The Talk

<!-- slide: stage -->

[Welcome to UtahJS!](https://www.youtube.com/watch?v=eULdnvFR8-o&t=150s) Are you ready to hear about CUTTING EDGE TECHNOLOGY, the wonders of AI, the outrageous things you can do in browsers now? ARE YOU READY TO PARTYYYYYYYYYYYY? YEAH

Uh cool, let's talk about textiles in the 1700s.

<!-- slide: textiles -->

## Textiles

Clothes were ruinously expensive in the early 1700s. Everybody was paying BALENCIAGA prices to walk around in peasant clothes.

<!-- slide: shirt -->

They took SO MUCH WORK to produce. Spin the fibers in to yarn, weave the yarn in to cloth, THEN cut and sew the cloth in to a shirt.

Before the industrial revolution, spinning was the slowest part. You would twist these fibers together with wheels or spindles, slowly and carefully adding more fibers to create yarn.

Because spinning took forever, rural families were constantly spinning. Weaving, the step of turning yarn in to fabric, was bottlenecked on spinning. [Spinning was labor-intensive, low-pay, and done at home](https://ehs.org.uk/spinning-the-industrial-revolution/).

<!-- slide: spinning -->

### Things Speed Up

The spinning wheel was the state of the art for centuries. A few inventions landed. First was the [spinning jenny](https://en.wikipedia.org/wiki/Spinning_jenny), which let an operator create many spools at once instead of just one.

Anyways, spinning jennys (jennies?) were hand-operated. Someone else invented the water frame, and someone else combined them both in to the [spinning mule](https://en.wikipedia.org/wiki/Spinning_mule).

The need for water power centralized spinning from homes in to factories, and basically killed [the demand for cottage spinning](https://pastandpresent.org.uk/a-historical-episode-of-job-destroying-technology-technological-unemployment-in-the-british-industrial-revolution/).

<!-- slide: weavers -->

Well, now spinning was way more efficient, faster, and cheaper. Yarn was abundant. Demand for weavers BOOMED.

_[Estimated British cotton handloom weavers](https://nyuad.nyu.edu/content/dam/nyuad/academics/divisions/social-science/working-papers/2017/0004.pdf#page=18)_

{% include handloom-weavers.svg %}

Wages spiked too! It was the GOLDEN YEARS OF WEAVING.

<!-- slide: forever -->

The end, everyone was gainfully employed forever and found satisfying work.

JK.

<!-- slide: power-loom -->

An English minister named Edmund Cartwright [invented the power loom](https://nyuad.nyu.edu/content/dam/nyuad/academics/divisions/social-science/working-papers/2017/0004.pdf#page=10), which automated weaving. You could just do things in the 1700s.

It sucked. Early automated looms were noisy, expensive, and slow. They required tons of capital to build them and their supporting infrastructure for steam power.

<!-- slide: decline -->

Over the next few decades, speeds increased. Human weavers had been replaced on an industrial scale, and their wages collapsed.

{% include handloom-weavers.svg full=true %}

<!-- slide: recap -->

Let's step back and review. Technological advancement expanded the supply of a thing, a skilled craft grew up around working with the thing, spiking wages AND employment, spiking wages led to crappy automation being worth it, which led to much better automation.

The outcome for people buying clothes was good. The outcome for employment was ROUGH.

<!-- slide: surprise -->

SURPRISE THIS WAS A TALK ABOUT AI THE WHOLE TIME

<!-- slide: gpt -->

## GPT-1

On June 11th, 2018, a little-known company called OpenAI released a post called "[Improving language understanding with unsupervised learning](https://openai.com/index/language-unsupervised/)". This was GPT-1.

Using this fancy new transformer architecture, they trained a model on a whole bunch of text. The way it understands language is by predicting next tokens.

<!-- slide: gpus -->

> Our approach requires an expensive pre-training step—1 month on 8 GPUs.

WHOAAAAA, EIGHT WHOLE GPUS???? Looks quaint in hindsight, back when GPUs were for videogames or <del>moneylaundering</del> I mean cryptocurrency.

It wasn't perfect, but neither was the power loom. We're off to the races.

<!-- slide: spinner -->

## So What

We're in the midst of our own profession's textile transformation, greatly compressed. It's still just getting started. What do we do?

This is an analogy, not a prediction, but there are some parallels here.

If you were a spinner in the 1700s, it DID NOT matter how good at spinning you got. You could be the mythical 10x spinner. The orphan-crushing machine is still coming for you.

<!-- slide: complement -->

[A task is complemented by automation if it is made more valuable by automation](https://economics.mit.edu/sites/default/files/inline-files/Why%20Are%20there%20Still%20So%20Many%20Jobs_0.pdf#page=5). Think weavers by spinning - there is more input, so the next dependent bit gets more important.

We want to be complemented by LLMs writing code, not substituted by them.

<!-- slide: coding -->

Coding is a thing that can be substituted by AI. Software engineering is what can be complemented by AI.

What can LLMs do well? I will do the other stuff!

What can that look like? Product management, review, architecture, all the other stuff!

<!-- slide: scheduling -->

### Simulations

I have made some really dumb architectural decisions in my day. I will still make dumb ones, but now you can whip up simulations, so they can at least be INFORMED dumb decisions!

We were designing a fair scheduling system at work to handle async processing of some jobs that come in from different customers, and we want to process them "fairly", so one giant upload from one customer doesn't starve all the other customers.

Previously, I would have scratched my head at this a bit, maybe read the literature, and then probably yolo-ed something stupid-simple to prod. But now, I can [SIMULATE](https://www.youtube.com/watch?v=eULdnvFR8-o&t=1100s), and play around with different parameters to see how it might behave.

I can also tell robots to add little flourishes that make me happy, because if they're working for me they're gonna have to whimsy-max.

Some of this might just magically be in the LLM's weights, so if you say "build a system that fairly schedules work given these parameters", you might get something good, but you definitely might not! You can test assumptions more easily than ever now. This is complemented by writing code being cheap, and helps us make better decisions.

<!-- slide: ratchets -->

### Build The Machinery Around Your Codebase

LLMs can write code, but they don't just drop ready-made in to your codebase. You can do excellent, important work making them more effective in your codebase, fitting them in, providing them context and feedback loops and useful guidance and helping avoid traps you've seen LLM-written code fall in to.

If AI is writing code in my codebase, how do I get it to write the highest-quality code I can? That's part of your job now!

We've got lint rules that would've gotten us thrown in prison back in the human-authored days, but LLMs are not offended when we nit-pick them to death.

We make extensive use of [ratchets](https://www.youtube.com/watch?v=eULdnvFR8-o&t=1200s) at work, where we decide on a new pattern or approach or abandon an old one.

We can use these lint rules to track the number of lint violations for this file. Don't let that number go above the current state. If it dips below the current state, we'll record the new state and kind of ratchet it down over time.

Migrating all at once is expensive and risky, but we can set up a little cron job to tell an LLM to submit a PR every day to migrate a little bit of the codebase and [the ratchet tightens](https://www.youtube.com/watch?v=eULdnvFR8-o&t=1350s), and our codebase is easier to work in and more consistent.

Now that writing code is easier, focus on what is complemented by it.

<!-- slide: reichstag -->

## Build Delightful Things

What happens when fabric becomes cheaper? You get [cool stuff like this](https://www.youtube.com/watch?v=eULdnvFR8-o&t=1450s).

<!-- slide: wrapped -->

_[Christo and Jeanne-Claude · Wrapped Reichstag · 1995](https://www.bundestag.de/dokumente/textarchiv/1994-02-25-christo-215814)_

It changes your relationship with the building - look at how alien it looks, this thing you might walk by every day if you live there. Look at how you notice the shapes and lines more. That is rad!

<!-- slide: time -->

There are possibilities I do not consider because I still have embedded deeply within my soul this idea that this will take a bunch of time.

<!-- slide: late -->

### Meeting Reminder

You don't have to build epic, civilization-scale things like this. If code is way cheaper, you can also build little bespoke personal programs you would never have built before. These are some of my favorite LLM stories. Here is my dumb one.

I'm always late to remote meetings, the easiest ones to be on time to. Something about the proliferation of automated reminders makes me rebel against them, and then I am rude to other people and I do not like that part. [So I built a thing!](https://github.com/jergason/meeting-countdown)

<!-- slide: countdown -->

I play this violent videogame called Helldivers 2 with my seven-year-old, which makes me either a really bad or really good dad. It's got this epic music that plays when you start a mission and drop down from the spaceship.

I just yelled at a robot for a few minutes, and now, 42 seconds before my meetings start, I get [the Helldivers 2 drop music](https://www.youtube.com/watch?v=eULdnvFR8-o&t=1570s)!

This, I do not ignore, because it makes me happy instead of annoyed. I think of my son, and also how funny it is that a robot wrote this for me, given the game is about blowing up robots.

A smarter dev or more motivated one could've made this before, but _I_ couldn't have, and now I can, and that's wonderful.

Software development is changing, and it will keep changing. I think we can still find fulfillment and richness and meaning and employment despite that change.

<!-- slide: treadmill -->

Don't just type faster. Step off the treadmill.

There is an endless parade of news and influencers and announcements, and keeping up can be exhausting, especially if you feel like you'll be obsolete if you do not. It is ok. The best cure for this for me is MAKING things.

<!-- slide: delight -->

Some of my favorite stories about AI are people saying, "Check out this cool thing I built."

And then someone else is like, "Well, you could use a SaaS app that does this thing."

I don't care. They made it. That's way cooler.

Will you do me a favor? Will you go out and make something? Just make something for YOU to use, for the sheer joy of it, to remind yourself why you got in to this.

Build something previously-impossible, even if it was just previously-impossible _to you_. [Tell me about it!](https://twitter.com/jamison_dance)

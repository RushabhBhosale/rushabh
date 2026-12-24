I like writing. I do not like looking up keywords, formatting text and resizing images. So I built a workflow in n8n that does those parts: I type an idea, choose a title by email, and about ten minutes later a formatted post with an image is on the site.

## What the workflow does

1. Collects keyword ideas around the topic
2. Writes five possible titles
3. Emails them to me and waits for my choice
4. Finds an image and adds the title to it
5. Writes the article
6. Sends it to my website

![The full n8n workflow, from topic to published post](/work/blog-workflow.webp)

## Keyword ideas without a paid tool

n8n calls Google Suggest with a simple request and pulls the ideas out of the answer.

```js
// n8n HTTP Request node
const topic = $('Google Sheets').first().$node["Blog Ideas"].json["Topic"];
const url = `http://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(topic)}`;
```

## Titles I approve by email

The topic goes to Mistral 7B through OpenRouter, which returns five titles. I answer the email with one word:

- `rewrite` asks for five new ones
- `1` to `5` picks that title and lets the workflow continue

This is the most useful step in the whole thing. It takes me a few seconds, and it decides whether the post is worth writing.

## The image

The workflow finds a picture through the Unsplash API, places the title on it and saves it at the right size.

## The article

Once the title is fixed, a second request writes about 800 words in Markdown, using notes about my tone.

## What I would tell a business owner

The same shape works for much more than blogs: collect information, prepare something, ask a person, then send it. The person in the middle is what makes it safe to use. If you have a task like that, [see what I automate](/services/automation).

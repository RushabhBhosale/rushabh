If your NativeWind classes suddenly stop applying in React Native, with no error, try this: put your screens, components and navigation inside one `app` folder and point the Tailwind config at it. That fixed it for me after hours of looking elsewhere.

## What worked at first

This was my `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./navigation/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: { extend: {} },
  plugins: [],
};
```

And this was the folder structure:

```text
/App.js
/screens
/components
/navigation
```

## What went wrong

After a couple of hours, the styles stopped applying. I had not changed the config or moved any code. I tried:

- Restarting Metro
- Clearing the cache
- Reinstalling Tailwind and NativeWind
- Checking every path
- Adding more content patterns

None of it helped. The one thing I noticed was the timing: it began right after I added React Navigation.

## The fix

I created an `app` folder, moved all my screens, components and navigation files into it, and changed the config:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: { extend: {} },
  plugins: [],
};
```

The final structure:

```text
/App.js
/app
  /screens
  /components
  /navigation
```

The styles came back straight away.

## Why it worked

I am not certain. My best guess is that NativeWind's scan or Metro's file watcher was failing silently outside the new structure.

One thing worth checking in your own config is a pattern like `./**/*`. It also matches files in `node_modules`, and the narrower version above does not.

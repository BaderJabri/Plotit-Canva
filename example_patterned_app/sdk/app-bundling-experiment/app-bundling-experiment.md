# @canva/app-bundling-experiment

## Installation instructions for the Starter Kit

### Install the package

- Download the provided `zip` file
- Unpack it in your app's `/sdk` directory (e.g. `my-app/sdk/app-bundling-experiment`)
- Delete the zip file from your app's directory
- Add the package by adding the following entry in your app's `package.json`

```diff
{
  ...,
  "dependencies": {
    ...,
+   "@canva/app-bundling-experiment": "./sdk/app-bundling-experiment",
    "@canva/app-ui-kit": "^3.6.0",
    ...
  },
  "devDependencies": {
    ...
  }
}
```

- Add the sdk to `tsconfig` paths

```diff
{
  "compilerOptions": {
    ...,
    "paths": {
      ...,
+     "@canva/app-bundling-experiment": ["./sdk/app-bundling-experiment"],
      "@canva/preview/*": ["./sdk/preview/*"],
      ...
    }
  }
}
```

- Run `npm install` from your app's root directory

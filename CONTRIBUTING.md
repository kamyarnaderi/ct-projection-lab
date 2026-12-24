# Contributing to CT Projection Lab

Start with [the example](examples/check.js). Measure how increasing the view count affects error with the same object and filter. A useful first contribution would be to work on this task from the [roadmap](README.md#roadmap).

> Add a second, fully synthetic object with its analytical area and a test.

Fork the repository and create a topic branch from `main`. Use Node.js 22 and run these commands from the root.

```sh
node examples/check.js
node --test tests/*.test.js
```

For interface changes, build `node build.mjs > lab.html` and try both languages in the browser. Name the checks you ran and any you skipped. For a bug fix, include a failing example and a regression test that passes after the change.

## Public feedback

Share only the view count, angle, filter, window and browser version. Use generated shapes. Use English or Persian. Reproduce the issue with generated inputs. Keep private code, personal records, screenshots of real systems, credentials and logs out of issues and commits.

برای گزارش خطا، از مثال ساختگی استفاده کنید. لطفاً اطلاعات واقعی افراد یا شرکت‌ها را نفرستید.

# Phase 01 — Cutflow প্রজেক্ট ফাউন্ডেশন

## ১. অবস্থা ও কাজের পরিধি

Phase 01 সম্পন্ন। `company-projects/cutflow/`-তে npm monorepo, Expo app, Hono Worker এবং shared packages তৈরি ও স্থানীয়ভাবে যাচাই করা হয়েছে। `development` প্রাথমিক Git শাখা। স্থানীয় OutcomeOS ও Arogdisha থেকে feature ও module বিন্যাস, নামকরণ, shared package boundaries এবং `.agents` সংগঠন অনুসরণ করা হয়েছে।

## ২. চূড়ান্ত ফোল্ডার কাঠামো

```text
cutflow/
├── .agents/
│   ├── agents/                 architect, mobile-engineer, backend-engineer, reviewer
│   ├── rules/                  architecture, coding-standards, mobile, backend,
│   │                           security, testing, workflow
│   └── skills/                 পাঁচটি skill, প্রতিটিতে SKILL.md
├── apps/
│   ├── mobile/
│   │   ├── src/
│   │   │   ├── app/            _layout.tsx, index.tsx
│   │   │   ├── config/         env.config.ts
│   │   │   └── lib/            api-client.ts
│   │   └── app.json, package.json, tsconfig.json, .env.example
│   └── api/
│       ├── src/
│       │   ├── index.ts, app.ts
│       │   └── config/, middleware/, routes/, types/
│       ├── tests/              health.test.ts
│       └── wrangler.jsonc, vitest.config.ts, package.json, tsconfig.json, .dev.vars.example
├── packages/
│   ├── contracts/              package.json, tsconfig.json, src/
│   └── typescript-config/      package.json, base.json
├── docs/
│   ├── architecture.md, development-guide.md, project-roadmap.md
│   └── phases/phase-01-foundation.md
├── AGENTS.md, README.md
├── package.json, package-lock.json
└── eslint.config.mjs, .editorconfig, .gitignore, .prettierignore, .prettierrc
```

Feature, assets, store ও API module-এর ভবিষ্যৎ অবস্থান [স্থাপত্য নথিতে](../architecture.md) আছে। সংশ্লিষ্ট কাজ শুরু হলে সেসব ডিরেক্টরি যোগ হবে।

## ৩. ইনস্টল করা সরাসরি নির্ভরতা

| কাজ                              | প্যাকেজ ও lockfile-এ থাকা সংস্করণ                                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| মোবাইল রানটাইম                   | `expo@58.1.5`, `react@19.3.0`, `react-native@0.88.2`                                                                                                                                 |
| ফাইলভিত্তিক রাউটিং ও Metro        | `expo-router@58.1.2`, `@expo/metro-runtime@58.0.19`                                                                                                                                  |
| Expo কনফিগ, লিঙ্কিং ও স্ট্যাটাস বার | `expo-constants@58.0.16`, `expo-linking@58.0.18`, `expo-status-bar@58.0.6`                                                                                                           |
| নেটিভ স্ক্রিন ও safe area          | `react-native-screens@4.31.0`, `react-native-safe-area-context@5.11.1`                                                                                                               |
| Router-এর peer dependencies      | `react-dom@19.3.0` DOM rendering-এর জন্য এবং `react-native-gesture-handler@3.3.0`, `react-native-reanimated@4.7.1`, `react-native-worklets@0.13.3` gesture ও animation runtime-এর জন্য |
| Worker HTTP রাউটিং ও স্থানীয় টুলিং | `hono@4.13.28`, `wrangler@4.177.0`                                                                                                                                                   |
| Worker runtime-এ স্বয়ংক্রিয় পরীক্ষা | `vitest@5.1.2`, `@cloudflare/vitest-plugin@1.13.2`                                                                                                                                   |
| টাইপ ও স্ট্যাটিক যাচাই             | `typescript@6.0.3`, `@types/node@24.19.5`, `@types/react@19.3.4`                                                                                                                     |
| Lint ও formatting                | `eslint@9.39.5`, `@eslint/js@9.39.5`, `eslint-config-expo@58.0.4`, `typescript-eslint@8.77.0`, `prettier@3.10.3`                                                                     |

দুটি স্থানীয় shared package ব্যবহার করা হয়েছে। `@cutflow/contracts` HTTP path, response type ও runtime guard দেয়। `@cutflow/typescript-config` strict TypeScript সেটিং শেয়ার করে। শেয়ার্ড স্টেটের প্রয়োজন দেখা দিলে Zustand বিবেচনা করা হবে। বর্তমান Expo lint preset-এর import plugin ESLint 9 পর্যন্ত সমর্থন করে। ইনস্টলে ESLint 9-এর support warning এসেছে।

চূড়ান্ত যাচাইয়ের সময় মোবাইল manifest-এ যোগ হওয়া Router peers ও রুটের version overrides সংরক্ষণ করা হয়েছে। এসব সংস্করণ Expo SDK 58-এর compatibility metadata-এর সঙ্গে মেলে। Expo Router, React Native ও mobile workspace একই React `19.3.0` copy resolve করে। [Expo SDK 58 dependency map](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json)

## ৪. নিয়ম, ভূমিকা ও স্কিল

বিদ্যমান সাতটি Cutflow নিয়ম `AGENTS.md` থেকে কাজের ধরন অনুযায়ী নির্দেশ করা হয়েছে। সেখানে phase scope, workspace boundaries, কোডের মান, পরিবেশ ও নিরাপত্তা, পরীক্ষা, Git workflow এবং হ্যান্ডঅফের শর্ত আছে।

চারটি Markdown ভূমিকা যোগ হয়েছে। `architect` workspace ও runtime boundaries পর্যালোচনা করে, `mobile-engineer` Expo পরিবর্তনের দায়িত্ব নেয়, `backend-engineer` Worker ও API contract নিয়ে কাজ করে, এবং `reviewer` পর্যবেক্ষণভিত্তিক পর্যালোচনার নির্দেশনা দেয়।

| নতুন স্কিল                 | কখন ব্যবহার হবে                                           |
| ------------------------ | -------------------------------------------------------- |
| `mobile-development`     | Expo, নেটিভ কনফিগ, API client বা state                   |
| `backend-development`    | Hono routes, middleware, contracts ও tests               |
| `cloudflare-development` | Wrangler, bindings ও Worker runtime                      |
| `feature-development`    | অনুমোদিত feature-এর workspace ownership ও বাস্তবায়ন        |
| `code-review`            | আচরণ, contract drift, secret isolation ও যাচাই পর্যালোচনা |

## ৫. মোবাইল ও ব্যাকএন্ড

মোবাইলে Expo Router-এর root layout, Cutflow নামের একটিমাত্র entry screen, `@/` alias, এবং Android ও iOS-এর package identifiers আছে। `EXPO_PUBLIC_API_URL` দিয়ে API origin সেট হয়। `getHealth()` shared contract ব্যবহার করে এবং configuration, network, HTTP ও invalid-response failure আলাদা করে।

Worker-এ `GET /api/v1/health` চালু। এটি HTTP 200 দিয়ে `{"status":"ok","service":"cutflow-api"}` ফেরত দেয়। Hono app-এ versioned routing, request ID, development browser CORS, structured logging এবং নিরাপদ JSON error response আছে। শুধু স্থানীয় উদাহরণ মান দিয়েই Worker চালানো যায়।

## ৬. যাচাই

| পরীক্ষা                                                                                | পর্যবেক্ষণ                                                                                                                                               |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| রুট `npm install`, `npm ci` ও `npm ls --depth=0 --all`                                 | Node `24.18.0` ও npm `11.16.0` দিয়ে চূড়ান্ত lockfile থেকে clean install সম্পন্ন। চারটি workspace ও shared package সঠিকভাবে resolve হয়েছে।                  |
| `npm run check`                                                                       | ESLint ও সব workspace-এর TypeScript যাচাই পাস। Worker runtime-এ পাঁচটি Vitest পরীক্ষা পাস।                                                               |
| `npm run format:check`                                                                | Prettier যাচাই পাস।                                                                                                                                    |
| `npm run config -w @cutflow/mobile` ও `npm run check:dependencies -w @cutflow/mobile` | SDK 58-এর Android ও iOS কনফিগ resolve হয়েছে। Expo dependency check পাস।                                                                                |
| `npm run build:api`                                                                   | Wrangler কনফিগ যাচাই ও স্থানীয় Worker bundle সফল হয়েছে।                                                                                                 |
| `npm run dev:api`                                                                     | `127.0.0.1:8787`-এ health endpoint HTTP 200 দিয়েছে। JSON, cache policy, request ID ও development CORS যাচাই করা হয়েছে।                                 |
| `npm run dev:mobile`                                                                  | Metro শুরু হয়েছে। Android ও iOS উভয়ের development manifest, Router entry bundle এবং shared contract-সহ API client bundle HTTP 200 দিয়েছে।                |
| Git, পরিবেশ ও স্কিল                                                                    | `git diff --check` এবং নতুন ফাইলের আলাদা whitespace check পাস। বাস্তব environment ফাইলের ignore rules ও পাঁচটি `SKILL.md`-এর frontmatter যাচাই করা হয়েছে। |

Sandbox-এ Cloudflare Vitest pool loopback listener চালাতে গিয়ে `EPERM` পেয়েছে। একই পাঁচটি case আলাদা Node pool-এ আবার পাস করেছে। Wrangler-এর চূড়ান্ত bundle সরাসরি `workerd`-এ চালিয়ে health 200, unversioned route 404 এবং CORS preflight 204 যাচাই করা হয়েছে। চূড়ান্ত dependency tree দিয়ে Android ও iOS-এর Hermes bundle export-ও সফল হয়েছে।

## ৭. চালানোর কমান্ড

রিপোজিটরির রুট থেকে Node.js 24 LTS ও npm 11 ব্যবহার করুন।

```bash
npm ci
cp apps/mobile/.env.example apps/mobile/.env.local
npm run dev:api
```

এরপর আলাদা টার্মিনালে health endpoint যাচাই করুন এবং Expo চালু করুন।

```bash
curl -fsS http://127.0.0.1:8787/api/v1/health
npm run dev:mobile
```

দৈনন্দিন যাচাইয়ের জন্য `npm run check`, `npm run format:check` ও `npm run build:api`। ডিভাইস অনুযায়ী API origin এবং প্রতিটি কমান্ডের বিবরণ [ডেভেলপমেন্ট গাইডে](../development-guide.md) আছে।

## ৮. সীমাবদ্ধতা ও বাকি সিদ্ধান্ত

- এই Linux পরিবেশে iOS Simulator নেই। Android emulator acceleration চালু আছে, তবে SDK-তে system image ইনস্টল নেই এবং ADB-তে কোনো সংযুক্ত ডিভাইস দেখা যায়নি। নেটিভ ডিভাইসে অ্যাপ চালিয়ে দেখার কাজ বাকি।
- প্রথমবার development manifest চাওয়ার সময় Expo asset discovery warning দিয়েছে। দুই প্ল্যাটফর্মের JavaScript bundle সফল হয়েছে। নেটিভ icon ও font rendering ডিভাইস পরীক্ষার আওতায় থাকবে।
- Expo Doctor registry DNS সমস্যায় চালানো যায়নি। Expo CLI-এর public config এবং SDK dependency check আলাদাভাবে পাস করেছে।
- Release-এর আগে `com.cutflow.mobile` identifier চূড়ান্ত করতে হবে। পরের কাজের জন্য মালিকের অনুমোদন ও Figma ডিজাইনের নির্দেশনা প্রয়োজন।
- D1 ও বিকল্প ডেটাবেসের স্থাপত্য, ব্যক্তিগত মিডিয়ার retention ও access policy, R2, Queues ও Workflows-এর binding, AI provider, এবং পৃথক compute-এ FFmpeg rendering-এর সক্ষমতা পরবর্তী সিদ্ধান্ত। সম্ভাব্য নামগুলো [স্থাপত্য নথিতে](../architecture.md) আছে।

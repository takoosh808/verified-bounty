const LICENSE_HEADER = /copyright|license|spdx-license-identifier/i;
const EFFECT_HOOKS = new Set(["useEffect", "useLayoutEffect"]);
const TIMERS = new Set(["setTimeout", "setInterval"]);

const isConstAssertion = (node) =>
  node.typeAnnotation?.type === "TSTypeReference" && node.typeAnnotation.typeName?.name === "const";

const noComments = {
  meta: { type: "suggestion", docs: { description: "Ban all comments except a license header." } },
  create(context) {
    return {
      Program(node) {
        const firstCode = node.body.length > 0 ? node.body[0].start : Number.POSITIVE_INFINITY;
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          const isHeader = comment.end <= firstCode && LICENSE_HEADER.test(comment.value);
          if (!isHeader) {
            context.report({ loc: comment.loc, message: "Comments are not allowed (only a license header at the top). Make the code self-explanatory: rename, extract, add a type, or add a test." });
          }
        }
      },
    };
  },
};

const noAssertions = {
  meta: { type: "problem", docs: { description: "Ban type assertions, non-null assertions, enums, and any." } },
  create(context) {
    return {
      TSAsExpression(node) {
        if (!isConstAssertion(node)) context.report({ node, message: "No type assertions. Parse the value with a zod schema or narrow it. `as const` is allowed." });
      },
      TSTypeAssertion(node) {
        context.report({ node, message: "No type assertions. Parse the value with a zod schema or narrow it." });
      },
      TSNonNullExpression(node) {
        context.report({ node, message: "No non-null assertions. Handle the null case." });
      },
      TSAnyKeyword(node) {
        context.report({ node, message: "No `any`. Use `unknown` and parse it." });
      },
      TSEnumDeclaration(node) {
        context.report({ node, message: "No enums. Use a string-literal union or an `as const` object." });
      },
    };
  },
};

const noJsonParse = {
  meta: { type: "problem", docs: { description: "Ban JSON.parse outside the shared helper." } },
  create(context) {
    return {
      CallExpression(node) {
        if (node.callee.type !== "MemberExpression") return;
        if (node.callee.object.name !== "JSON" || node.callee.property.name !== "parse") return;
        context.report({ node, message: "No JSON.parse. Use parseJson from src/shared/parse-json.ts and parse the result with zod." });
      },
    };
  },
};

const noTimers = {
  meta: { type: "problem", docs: { description: "Ban timer hacks outside the scheduler." } },
  create(context) {
    return {
      CallExpression(node) {
        if (node.callee.type === "Identifier" && TIMERS.has(node.callee.name)) {
          context.report({ node, message: "No timer hacks. Fix the root cause or use src/shared/scheduler." });
        }
      },
    };
  },
};

const noEffect = {
  meta: { type: "problem", docs: { description: "Ban useEffect and useLayoutEffect in client code." } },
  create(context) {
    return {
      ImportSpecifier(node) {
        if (EFFECT_HOOKS.has(node.imported.name)) {
          context.report({ node, message: "useEffect is banned. Compute during render, handle it in the event handler, or use the data layer." });
        }
      },
      MemberExpression(node) {
        if (node.property.type === "Identifier" && EFFECT_HOOKS.has(node.property.name)) {
          context.report({ node, message: "useEffect is banned. Compute during render, handle it in the event handler, or use the data layer." });
        }
      },
    };
  },
};

export default {
  meta: { name: "bounty" },
  rules: {
    "no-comments": noComments,
    "no-assertions": noAssertions,
    "no-json-parse": noJsonParse,
    "no-timers": noTimers,
    "no-effect": noEffect,
  },
};

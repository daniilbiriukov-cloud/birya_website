import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "./mdx-components";

/** Compiles an article's MDX at build time (static generation) and renders it with BIRYA components. */
export async function MdxContent({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...(runtime as unknown as Parameters<typeof evaluate>[1]),
    remarkPlugins: [remarkGfm],
  });
  return <Content components={mdxComponents as never} />;
}

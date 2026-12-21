"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "./client";
import { localPath } from "./config";

/** next/link that stays in the current language: write href="/about" everywhere. */
export default function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={localPath(useLang(), href)} {...rest} />;
}

"use client";

/** A download link that goes straight to the author's release file. */
export function ApkLink({ repo: _repo, url, children, ...rest }: { repo: string; url: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={url} {...rest}>
      {children}
    </a>
  );
}

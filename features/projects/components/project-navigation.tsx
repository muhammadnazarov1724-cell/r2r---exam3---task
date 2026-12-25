"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Project } from "../schema";

type List = { slug: string; projects: Project[] };
export const ProjectListContext = createContext<List | null>(null);
const Publish = createContext<(list: List) => void>(() => {});

export function ProjectNavigation({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<List | null>(null);
  return (
    <Publish value={setList}>
      <ProjectListContext value={list}>{children}</ProjectListContext>
    </Publish>
  );
}

// The sidebar lives above the route that knows the workspace slug.
export function SidebarProjects({ slug, projects }: List) {
  const publish = useContext(Publish);
  useEffect(() => { publish({ slug, projects }); }, [publish, slug, projects]);
  return null;
}

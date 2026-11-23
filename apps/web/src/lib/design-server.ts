import { cookies } from "next/headers";
import { cache } from "react";

import { DESIGN_COOKIE, designFrom, type Design } from "@/config/design";

/** The design this request's browser picked (see config/design.ts). */
export const getDesign = cache(async (): Promise<Design> => designFrom((await cookies()).get(DESIGN_COOKIE)?.value));

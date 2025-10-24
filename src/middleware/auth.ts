import { Request, Response, NextFunction } from "express";

/**
 * Simple bearer-token protection for /docs.
 * In prod you can replace with proper auth (OAuth, Basic, cookie/session).
 */
// export function requireDocsAuth(
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) {
//   if (
//     process.env.NODE_ENV === "development" ||
//     process.env.DISABLE_DOCS_AUTH === "true"
//   ) {
//     return next();
//   }

//   res.setHeader("WWW-Authenticate", 'Bearer realm="docs"');
//   return res.status(401).send("Unauthorized");
// }

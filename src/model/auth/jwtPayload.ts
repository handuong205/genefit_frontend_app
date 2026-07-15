export type JwtPayload = {
  sub: string;
  scope: string;
  iss: string;
  id: number;
  exp: number;
  iat: number;
  jti: string;
}
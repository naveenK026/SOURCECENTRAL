export async function GET() {
  return Response.json({
    status: "ok",
    service: "sourcecentral-web",
    stage: "foundation"
  });
}

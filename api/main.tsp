import "@typespec/http";
import "@typespec/openapi";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "Регистратура" })
@info(#{ version: "0.0.0" })
@doc("Minimal application bootstrap. Generated from api/main.tsp; DO NOT EDIT the OpenAPI output.")
@server("/", "Same origin as the frontend")
@tagMetadata("Health", #{ description: "Application availability checks" })
namespace Registratura;

@doc("Health of the application process, without external dependency checks.")
@example(#{ status: "ok" })
model Health {
  @doc("The application process is responding.")
  @example("ok")
  status: "ok";
}

@route("/api/healthz")
@get
@summary("Check that the application is running")
@doc("Returns the health of the running application; no external dependencies are checked.")
@tag("Health")
@opExample(#{ returnType: #{ status: "ok" } })
op health(): Health;

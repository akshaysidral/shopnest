import { ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import type { AuthenticatedUser } from "./authenticated-user.js";
import { Roles } from "./roles.decorator.js";
import { RolesGuard } from "./roles.guard.js";

class ControllerFixture {
  @Roles("admin")
  adminRoute(this: void): void {}

  publicRoute(this: void): void {}
}

describe("RolesGuard", () => {
  const guard = new RolesGuard(new Reflector());
  const controller = new ControllerFixture();

  function contextFor(
    handler: Function,
    user?: AuthenticatedUser
  ): ExecutionContextHost {
    return new ExecutionContextHost(
      [{ user }, {}, () => undefined],
      ControllerFixture,
      handler
    );
  }

  it("allows routes without role metadata", () => {
    expect(guard.canActivate(contextFor(controller.publicRoute))).toBe(true);
  });

  it("allows a user with a required role", () => {
    expect(
      guard.canActivate(
        contextFor(controller.adminRoute, { id: "user-1", groups: ["admin"] })
      )
    ).toBe(true);
  });

  it("rejects users without a required role", () => {
    expect(() =>
      guard.canActivate(
        contextFor(controller.adminRoute, { id: "user-2", groups: ["shopper"] })
      )
    ).toThrow(ForbiddenException);
  });
});

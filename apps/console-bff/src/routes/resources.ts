import { Router } from "express";
import { getClient } from "../aws/clientFactory.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getMapping } from "../registry/index.js";
import { serialize } from "../lib/serialize.js";

export const resourcesRouter = Router();

class HttpError extends Error {
  constructor(
    public status: number,
    name: string,
    message: string,
  ) {
    super(message);
    this.name = name;
  }
}

function requireMapping(service: string, resource: string) {
  const mapping = getMapping(service, resource);
  if (!mapping) {
    throw new HttpError(
      404,
      "NotFound",
      `No mapping for ${service}/${resource}`,
    );
  }
  return mapping;
}

resourcesRouter.get(
  "/:service/:resource",
  asyncHandler(async (req, res) => {
    const { service, resource } = req.params;
    const mapping = requireMapping(service, resource);

    const input = mapping.list.input
      ? mapping.list.input(req.query as Record<string, unknown>)
      : {};
    const client = getClient(service);
    const output = await client.send(new mapping.list.command(input));
    res.json(serialize(output));
  }),
);

resourcesRouter.post(
  "/:service/:resource",
  asyncHandler(async (req, res) => {
    const { service, resource } = req.params;
    const mapping = requireMapping(service, resource);

    if (!mapping.create) {
      throw new HttpError(
        405,
        "MethodNotAllowed",
        `create not supported for ${service}/${resource}`,
      );
    }

    const input = mapping.create.input(
      (req.body ?? {}) as Record<string, unknown>,
    );
    const client = getClient(service);
    const output = await client.send(new mapping.create.command(input));
    res.status(201).json(serialize(output));
  }),
);

resourcesRouter.get(
  "/:service/:resource/:id",
  asyncHandler(async (req, res) => {
    const { service, resource, id } = req.params;
    const mapping = requireMapping(service, resource);

    if (!mapping.get) {
      throw new HttpError(
        405,
        "MethodNotAllowed",
        `get not supported for ${service}/${resource}`,
      );
    }

    const input = mapping.get.input(id);
    const client = getClient(service);
    const output = await client.send(new mapping.get.command(input));
    res.json(serialize(output));
  }),
);

resourcesRouter.delete(
  "/:service/:resource/:id",
  asyncHandler(async (req, res) => {
    const { service, resource, id } = req.params;
    const mapping = requireMapping(service, resource);

    if (!mapping.remove) {
      throw new HttpError(
        405,
        "MethodNotAllowed",
        `delete not supported for ${service}/${resource}`,
      );
    }

    const input = mapping.remove.input(id);
    const client = getClient(service);
    await client.send(new mapping.remove.command(input));
    res.status(204).end();
  }),
);

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";

function bodyOf(exception: HttpException): {
  detail: string;
  errors?: unknown;
} {
  const body = exception.getResponse();
  if (typeof body === "string") {
    return { detail: body };
  }
  const record = body as Record<string, unknown>;
  const detail =
    typeof record.detail === "string"
      ? record.detail
      : Array.isArray(record.message)
        ? record.message.map(String).join("; ")
        : typeof record.message === "string"
          ? record.message
          : exception.message;
  return record.errors === undefined
    ? { detail }
    : { detail, errors: record.errors };
}

/** Every error leaves as `{ detail, errors? }`; unexpected ones are logged and masked. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json(bodyOf(exception));
      return;
    }

    this.logger.error(
      "Unhandled exception",
      exception instanceof Error ? exception.stack : exception,
    );
    response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ detail: "Internal server error" });
  }
}

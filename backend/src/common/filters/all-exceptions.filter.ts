import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { STATUS_CODES } from 'node:http';
import { Request, Response } from 'express';

interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  details?: unknown;
  path: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    this.logException(exception);

    const errorResponse = this.buildErrorResponse(exception, request);

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(
    exception: unknown,
    request: Request,
  ): ErrorResponse {
    if (exception instanceof PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        // P2002 indicates a unique constraint violation.
        return this.createErrorResponse(
          HttpStatus.CONFLICT,
          'A record with this value already exists',
          request,
        );
      }

      if (exception.code === 'P2025') {
        // P2025 indicates that the required database record was not found.
        return this.createErrorResponse(
          HttpStatus.NOT_FOUND,
          'The requested record was not found',
          request,
        );
      }
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse: unknown = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const body = exceptionResponse as Record<string, unknown>;
        const message = this.extractMessage(body.message);
        const details =
          statusCode === HttpStatus.BAD_REQUEST &&
          message === 'Validation failed' &&
          Array.isArray(body.details)
            ? body.details
            : undefined;

        return this.createErrorResponse(statusCode, message, request, details);
      }

      const message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : exception.message;

      return this.createErrorResponse(statusCode, message, request);
    }

    return this.createErrorResponse(
      HttpStatus.INTERNAL_SERVER_ERROR,
      'Internal server error',
      request,
    );
  }

  private extractMessage(message: unknown): string {
    if (typeof message === 'string') {
      return message;
    }

    if (Array.isArray(message)) {
      return message
        .filter((item): item is string => typeof item === 'string')
        .join(', ');
    }

    return 'An error occurred';
  }

  private createErrorResponse(
    statusCode: number,
    message: string,
    request: Request,
    details?: unknown,
  ): ErrorResponse {
    const errorResponse: ErrorResponse = {
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Error',
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    };

    if (details !== undefined) {
      errorResponse.details = details;
    }

    return errorResponse;
  }

  private logException(exception: unknown): void {
    if (exception instanceof Error) {
      this.logger.error(exception.stack ?? exception.message);
      return;
    }

    this.logger.error(String(exception));
  }
}

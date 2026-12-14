import { BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';

interface ValidationDetail {
  field: string;
  messages: string[];
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): ValidationDetail[] {
  return errors.flatMap((error) => {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    const messages = Object.values(error.constraints ?? {});
    const currentDetails: ValidationDetail[] =
      messages.length > 0 ? [{ field, messages }] : [];

    return [
      ...currentDetails,
      ...flattenValidationErrors(error.children ?? [], field),
    ];
  });
}

export function validationExceptionFactory(
  errors: ValidationError[],
): BadRequestException {
  return new BadRequestException({
    message: 'Validation failed',
    details: flattenValidationErrors(errors),
  });
}

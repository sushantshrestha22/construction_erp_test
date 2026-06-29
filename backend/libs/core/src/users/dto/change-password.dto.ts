import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  MinLength,
  MaxLength,
  Matches,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'PasswordMatch', async: false })
export class PasswordMatchConstraint implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints;
    const relatedValue = (args.object as any)[relatedPropertyName];
    return confirmPassword === relatedValue;
  }

  defaultMessage() {
    return 'Confirm password must match the new password';
  }
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'currentPassword123!' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @MaxLength(20, { message: 'New password must be at most 20 characters long' })
  @Matches(/(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*])/, {
    message: 'New password is too weak',
  })
  newPassword: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  @Validate(PasswordMatchConstraint, ['newPassword'])
  confirmNewPassword: string;
}

export class SetPasswordDto {
  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @MaxLength(20, { message: 'New password must be at most 20 characters long' })
  @Matches(/(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*])/, {
    message: 'New password is too weak',
  })
  newPassword: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  @Validate(PasswordMatchConstraint, ['newPassword'])
  confirmPassword: string;

  @ApiProperty({ example: 'NewPassword123!' })
  @IsString()
  token: string;
}

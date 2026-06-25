import {
    registerDecorator,
    ValidationOptions,
    ValidationArguments,
    ValidatorConstraint,
    ValidatorConstraintInterface,
} from 'class-validator';
import { FileSystemStoredFile } from 'nestjs-form-data';

const validImageTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];
const backendUrl = process.env.BACKEND_URL;

@ValidatorConstraint({ async: false })
class IsUrlOrFileConstraint implements ValidatorConstraintInterface {
    validate(value: any, args: ValidationArguments) {
        const required = args.constraints[0]?.required;
        const each = args.constraints[0]?.each;

        if (required && !value) {
            return false;
        }

        if (each) {
            for (const item of value) {
                if (item instanceof FileSystemStoredFile) {
                    return validImageTypes.includes(item.mimetype);
                }
                if (item?.startsWith(backendUrl)) {
                    return true;
                }
            }
            return false;
        }

        if (value instanceof FileSystemStoredFile) {
            return validImageTypes.includes(value.mimetype);
        }

        return value?.startsWith(backendUrl);
    }

    defaultMessage(args: ValidationArguments) {
        const required = args.constraints[0]?.required;
        if (required) {
            return `${args.property} is required and must be a URL or a file of type ${validImageTypes.join(', ')}`;
        }
        return `${args.property} must be a URL or a file of type ${validImageTypes.join(', ')}`;
    }
}

export function IsUrlOrFile(validationOptions?: ValidationOptions & { required?: boolean }) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [validationOptions],
            validator: IsUrlOrFileConstraint,
        });
    };
}
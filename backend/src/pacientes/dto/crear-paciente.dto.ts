import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Todos los pacientes se guardan en mayúsculas, sin importar cómo los haya
// escrito quien registra (recepción, el formulario de citas, Postman, etc.).
const aMayusculas = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

export class CrearPacienteDto {
  @IsString()
  // DNI (8 dígitos) o carnet de extranjería (9 o más): el formulario valida el largo según el tipo.
  @Matches(/^\d{6,12}$/, { message: 'El documento debe tener entre 6 y 12 dígitos' })
  dni: string;

  @Transform(aMayusculas)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombres: string;

  @Transform(aMayusculas)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellidos: string;

  @IsOptional()
  @IsIn(['M', 'F'])
  sexo?: string;

  // Obligatoria: ajusta los rangos del triaje. Se vuelve a pedir en cada cita.
  // Permite decimales (ej. 12.5 para 12 años y 6 meses).
  @Type(() => Number)
  @IsNumber(
    { allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 },
    { message: 'La edad debe ser un número válido (hasta 2 decimales)' },
  )
  @Min(0, { message: 'La edad no puede ser negativa' })
  @Max(120, { message: 'La edad no puede ser mayor de 120 años' })
  edad: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  celular?: string;
}

-- 011_edad_decimal_pacientes.sql
-- Permite almacenar la edad del paciente con decimales (ej. 12.5 = 12 años y 6 meses).

BEGIN;

ALTER TABLE pacientes DROP CONSTRAINT IF EXISTS pacientes_edad_check;

ALTER TABLE pacientes
    ALTER COLUMN edad TYPE NUMERIC(5, 2) USING edad::NUMERIC(5, 2);

ALTER TABLE pacientes
    ADD CONSTRAINT pacientes_edad_check CHECK (edad >= 0 AND edad <= 120);

COMMIT;

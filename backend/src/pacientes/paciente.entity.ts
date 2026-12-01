import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('pacientes')
export class Paciente {
  @PrimaryGeneratedColumn({ name: 'paciente_id' })
  id: number;

  @Column({ name: 'historia_clinica', length: 20, unique: true })
  historiaClinica: string;

  @Column({ length: 15, unique: true })
  dni: string;

  @Column({ length: 100 })
  nombres: string;

  @Column({ length: 100 })
  apellidos: string;

  @Column({ type: 'varchar', length: 1, nullable: true })
  sexo: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  celular: string | null;

  // Edad en años (con hasta 2 decimales, ej. 12.5 para 12 años y 6 meses) al
  // momento del último registro. NULL en los pacientes previos al campo.
  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value: number | null) => value,
      from: (value: string | number | null) =>
        value === null || value === undefined ? null : Number(value),
    },
  })
  edad: number | null;

  @CreateDateColumn({ name: 'fecha_registro', type: 'timestamp' })
  fechaRegistro: Date;
}

import { CompanyType } from "@/enums";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { CityEntity } from "./city.entity";
import { StateEntity } from "./state.entity";
import { User } from "./user.entity";

@Entity("builders")
export class Builder {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Basic Details
  @Column({ type: "varchar", length: 255 })
  builderName!: string;

  @Column({ type: "varchar", length: 255 })
  brandName!: string;

  @Column({ type: "enum", enum: CompanyType })
  companyType!: CompanyType;

  @Column({ type: "int" })
  yearEstablished!: number;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  lat!: number;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  long!: number;

  @Column({ type: "text" })
  headOffice!: string;

  @Column({ type: "text", nullable: true })
  corporateOffice?: string;

  // State and City relationships
  @ManyToOne(() => StateEntity, { nullable: false })
  @JoinColumn({ name: "stateId" })
  state!: StateEntity;

  @Column({ type: "uuid" })
  stateId!: string;

  @ManyToOne(() => CityEntity, { nullable: false })
  @JoinColumn({ name: "cityId" })
  city!: CityEntity;

  @Column({ type: "uuid" })
  cityId!: string;

  // Contact Person Details
  @Column({ type: "varchar", length: 255 })
  contactPerson!: string;

  @Column({ type: "varchar", length: 100 })
  designation!: string;

  @Column({ type: "varchar", length: 255 })
  contactPersonEmail!: string;

  @Column({ type: "varchar", length: 20 })
  contactPersonPhone!: string;

  @Column({ type: "varchar", length: 20 })
  mobile!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  altMobile?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  altEmail?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  website?: string;

  // Legal & Verification (file paths as strings)
  @Column({ type: "varchar", length: 10, nullable: true })
  pan?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  panUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 15, nullable: true })
  gst?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  gstUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 21, nullable: true })
  cin?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  cinUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 255, nullable: true })
  signatory?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  signatoryId?: string; // S3 URL

  // Company Profile
  @Column({ type: "varchar", length: 500 })
  logo!: string; // S3 URL

  @Column({ type: "varchar", length: 500, nullable: true })
  banner?: string; // S3 URL

  @Column({ type: "text" })
  about!: string;

  @Column({ type: "text", nullable: true })
  mission?: string;

  // Projects
  @Column({ type: "int", nullable: true, default: 0 })
  completed?: number;

  @Column({ type: "int", nullable: true, default: 0 })
  ongoing?: number;

  @Column({ type: "int", nullable: true, default: 0 })
  upcoming?: number;

  @Column({ type: "text", nullable: true })
  highlights?: string;

  @Column({ type: "text", nullable: true })
  awards?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  brochure?: string; // S3 URL

  // Social Media
  @Column({ type: "varchar", length: 500, nullable: true })
  facebook?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  instagram?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  linkedin?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  youtube?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  twitter?: string;

  // Audit fields
  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "createdBy" })
  createdByUser!: User;

  @Column({ type: "uuid" })
  createdBy!: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "updatedBy" })
  updatedByUser!: User;

  @Column({ type: "uuid" })
  updatedBy!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

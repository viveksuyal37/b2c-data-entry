import { BrokerStatus, FirmType, PropertySpecialization } from "@/enums";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { CityEntity } from "./city.entity";
import { StateEntity } from "./state.entity";
import { User } from "./user.entity";

@Entity("brokers")
export class Broker {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Basic Details
  @Column({ type: "varchar", length: 255 })
  agencyName!: string;

  @Column({ type: "varchar", length: 255 })
  contactPerson!: string;

  @Column({ type: "varchar", length: 255 })
  contactPersonEmail!: string;

  @Column({ type: "varchar", length: 20 })
  contactPersonPhone!: string;

  @Column({ type: "enum", enum: FirmType })
  firmType!: FirmType;

  @Column({ type: "int" })
  yearEstablished!: number;

  @Column({ type: "varchar", length: 20 })
  mobile!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  altMobile?: string;

  @Column({ type: "varchar", length: 255 })
  emailId!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  altEmail?: string;

  // Address Details
  @Column({ type: "text" })
  address1!: string;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  lat!: number;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  long!: number;

  @Column({ type: "text", nullable: true })
  address2?: string;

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

  @Column({ type: "varchar", length: 6 })
  pincode!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  website?: string;

  // Legal & Verification (file paths as strings)
  @Column({ type: "varchar", length: 100, nullable: true })
  rera?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  reraUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 10, nullable: true })
  pan?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  panUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 15, nullable: true })
  gst?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  gstUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 12, nullable: true })
  aadhaar?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  aadhaarUpload?: string; // S3 URL

  @Column({ type: "varchar", length: 500, nullable: true })
  agencyReg?: string; // S3 URL

  // Authorized Signatory
  @Column({ type: "varchar", length: 255, nullable: true })
  signatory?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  signatoryId?: string; // S3 URL

  // Professional Profile
  @Column({ type: "varchar", length: 500 })
  picture!: string; // S3 URL

  @Column({ type: "text" })
  bio!: string;

  @Column({ type: "int" })
  experience!: number;

  @Column({ type: "varchar", length: 100, nullable: true })
  license?: string;

  @Column({ type: "simple-array" })
  specialization!: PropertySpecialization[];


  @ManyToMany(() => CityEntity)
  @JoinTable({
    name: 'broker_locations',
    joinColumn: {
      name: 'broker_id',
      referencedColumnName: 'id'
    },
    inverseJoinColumn: {
      name: 'city_id',
      referencedColumnName: 'id'
    }
  })
  locations!: CityEntity[];

  @Column({ type: "int", nullable: true })
  propertiesListed?: number;

  @Column({ type: "text", nullable: true })
  languages?: string;

  // Company Details
  @Column({ type: "int", nullable: true })
  teamSize?: number;

  @Column({ type: "int", nullable: true })
  branches?: number;

  @Column({ type: "text", nullable: true })
  branchDetails?: string;

  @Column({ type: "text", nullable: true })
  teamDetails?: string;

  // Social Media
  @Column({ type: "varchar", length: 500, nullable: true })
  facebook?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  instagram?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  linkedin?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  youtube?: string;

  // Status and Audit
  @Column({ type: "enum", enum: BrokerStatus, default: BrokerStatus.PENDING })
  status!: BrokerStatus;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: "createdBy" })
  createdByUser!: User;

  @Column({ type: "uuid" })
  createdBy!: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updatedBy" })
  updatedByUser?: User;

  @Column({ type: "uuid", nullable: true })
  updatedBy?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

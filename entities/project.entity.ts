import { LocalityEntity } from "@/entities/locality.entity";
import { ProjectStatus, ProjectType } from "@/enums";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Builder } from "./builder.entity";
import { CityEntity } from "./city.entity";
import { StateEntity } from "./state.entity";
import { User } from "./user.entity";

// Unit Configuration interface for JSON column
export interface UnitConfig {
  enabled: boolean;
  units?: number;
  size?: number;
  priceRangeTo?: string;
  priceRangeFrom?: string;
}

// Unit Configurations interface
export interface UnitConfigurations {
  '1bhk': UnitConfig;
  '2bhk': UnitConfig;
  '3bhk': UnitConfig;
  '4bhk': UnitConfig;
  'penthouse': UnitConfig;
}

@Entity("projects")
export class Project {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Basic Details
  @Column({ type: "varchar", length: 255 })
  projectName!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  tagline?: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "enum", enum: ProjectType })
  projectType!: ProjectType;

  @Column({ type: "enum", enum: ProjectStatus })
  projectStatus!: ProjectStatus;

  @Column({ type: "date" })
  launchDate!: string;

  @Column({ type: "date" })
  possessionDate!: string;

  @Column({ type: "varchar", length: 100 })
  reraNumber!: string;

  // Location & Builder
  @ManyToOne(() => Builder, { nullable: false })
  @JoinColumn({ name: "builderId" })
  builder!: Builder;

  @Column({ type: "uuid" })
  builderId!: string;

  @Column({ type: "text" })
  projectAddress!: string;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  lat!: number;

  @Column({ type: "decimal", precision: 10, scale: 8 })
  long!: number;

  @Column({ type: 'varchar', length: 255 })
  localityPlaceId: string;

  @ManyToOne(() => LocalityEntity, { nullable: false })
  @JoinColumn({ name: 'localityPlaceId', referencedColumnName: 'placeId' })
  locality: LocalityEntity;

  @Column({ type: "varchar", length: 255, nullable: true })
  landmark?: string;

  @ManyToOne(() => CityEntity, { nullable: false })
  @JoinColumn({ name: "cityId" })
  city!: CityEntity;

  @Column({ type: "uuid" })
  cityId!: string;

  @ManyToOne(() => StateEntity, { nullable: false })
  @JoinColumn({ name: "stateId" })
  state!: StateEntity;

  @Column({ type: "uuid" })
  stateId!: string;

  @Column({ type: "varchar", length: 6 })
  pincode!: string;

  // Project Specifications
  @Column({ type: "decimal", precision: 10, scale: 2 })
  totalArea!: number;

  @Column({ type: "int" })
  totalUnits!: number;

  @Column({ type: "int" })
  totalTowers!: number;

  @Column({ type: "int" })
  floorsPerTower!: number;

  @Column({ type: "json" })
  unitConfigs!: UnitConfigurations;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  openSpace?: number;

  @Column({ type: "int", nullable: true })
  parkingSpaces?: number;

  // Amenities
  @Column({ type: "simple-array", default: "" })
  amenities!: string[];

  @Column({ type: "text", nullable: true })
  additionalAmenities?: string;

  @Column({ type: "decimal", precision: 8, scale: 2, nullable: true })
  airportDistance?: number;

  @Column({ type: "decimal", precision: 8, scale: 2, nullable: true })
  railwayDistance?: number;

  @Column({ type: "text", nullable: true })
  schoolsNearby?: string;

  @Column({ type: "text", nullable: true })
  hospitalsNearby?: string;

  // Pricing & Media

  @Column({ type: "text", nullable: true })
  paymentPlan?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  coverImage?: string;

  @Column({ type: "simple-array", default: "" })
  galleryImages!: string[];

  @Column({ type: "varchar", length: 500, nullable: true })
  videoUrl?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  virtualTour?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  projectBrochure?: string;

  // Legal & Approvals
  @Column({ type: "varchar", length: 500, nullable: true })
  reraDoc?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  approvalDoc?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  occupancyCert?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  environmentClearance?: string;

  @Column({ type: "varchar", length: 255 })
  salesPerson!: string;

  @Column({ type: "varchar", length: 20 })
  salesNumber!: string;

  @Column({ type: "varchar", length: 255 })
  salesEmail!: string;

  // Audit fields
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

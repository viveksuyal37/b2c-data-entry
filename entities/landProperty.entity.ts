import { CityEntity } from '@/entities/city.entity';
import { LocalityEntity } from '@/entities/locality.entity';
import { User } from '@/entities/user.entity';
import {
  AreaUnit,
  LandApprovedBy,
  LandType,
  LengthUnit,
  ListingType,
  MaintenanceFrequency,
  OwnershipType,
  PossessionStatus,
  PostedBy,
  PriceIncludesItem,
  PropertyFacing,
  RenewalStatus,
  YesNo
} from '@/enums';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';


@Entity('land_properties')
export class LandProperty {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Property Type Fields
  @Column({ type: 'enum', enum: ListingType })
  listingType: ListingType;

  @Column({ type: 'varchar', length: 255 })
  localityPlaceId: string;

  @ManyToOne(() => LocalityEntity, { nullable: false })
  @JoinColumn({ name: 'localityPlaceId', referencedColumnName: 'placeId' })
  locality: LocalityEntity;

  @Column({ type: 'uuid' })
  cityId: string;

  @ManyToOne(() => CityEntity)
  @JoinColumn({ name: 'cityId' })
  city: CityEntity;

  // Land Details Fields
  @Column({ type: 'varchar', length: 255 })
  propertyTitle: string;

  @Column({ type: 'enum', enum: LandType })
  landType: LandType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  area: number;

  @Column({ type: 'enum', enum: AreaUnit })
  areaUnit: AreaUnit;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  length: number;

  @Column({ type: 'enum', enum: LengthUnit, nullable: true })
  lengthUnit: LengthUnit;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  breadth: number;

  @Column({ type: 'enum', enum: LengthUnit, nullable: true })
  breadthUnit: LengthUnit;

  @Column({ type: 'enum', enum: PropertyFacing, nullable: true })
  facing: PropertyFacing;

  @Column({ type: 'varchar', length: 100, nullable: true })
  landPlotNumber: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  roadWidth: number;

  @Column({ type: 'enum', enum: YesNo })
  boundaryWall: YesNo;

  @Column({ type: 'enum', enum: YesNo })
  waterConnection: YesNo;

  @Column({ type: 'enum', enum: YesNo })
  electricityConnection: YesNo;

  @Column({ type: 'enum', enum: LandApprovedBy })
  approvedBy: LandApprovedBy;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nearbyLandmark: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  brokerage: number;

  @Column({ type: 'text', nullable: true })
  registrationOffers: string;

  // Land Amenities Fields
  @Column({ type: 'json', default: '[]' })
  amenities: string[];

  @Column({ type: 'text', nullable: true })
  additionalFeatures: string;

  // Ownership Details Fields
  @Column({ type: 'enum', enum: OwnershipType, nullable: true })
  ownershipType: OwnershipType;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ownerName: string;

  @Column({ type: 'text', nullable: true })
  ownerAddress: string;

  @Column({ type: 'enum', enum: PossessionStatus })
  possessionStatus: PossessionStatus;

  @Column({ type: 'int' })
  ageOfOwnership: number;

  @Column({ type: 'enum', enum: RenewalStatus, nullable: true })
  renewalStatus: RenewalStatus;

  @Column({ type: 'date', nullable: true })
  leaseholdExpiryDate: Date;

  @Column({ type: 'int', nullable: true })
  leaseDuration: number;

  @Column({ type: 'enum', enum: PostedBy })
  postedBy: PostedBy;

  @Column({ type: 'enum', enum: YesNo })
  isTransferChargesApplicable: YesNo;

  @Column({ type: 'enum', enum: YesNo, nullable: true })
  occupancyCertificate: YesNo;

  @Column({ type: 'enum', enum: YesNo, nullable: true })
  isPreRentedOrLeased: YesNo;

  // Pricing Fields
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  expectedPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  monthlyRent: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  bookingAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  securityAmount: number;

  @Column({ type: 'int', nullable: true })
  lockInPeriod: number;

  @Column({ type: 'enum', enum: YesNo })
  isMaintenanceChargesIncluded: YesNo;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maintenanceCharge: number;

  @Column({ type: 'enum', enum: MaintenanceFrequency, nullable: true })
  maintenanceFrequency: MaintenanceFrequency;

  @Column({ type: 'enum', enum: YesNo })
  consentOfBrokers: YesNo;

  @Column({ type: 'enum', enum: YesNo, nullable: true })
  taxAndGovChargesIncluded: YesNo;

  @Column({ type: 'enum', enum: YesNo })
  stampDutyAndRegistrationExpense: YesNo;

  @Column({ type: 'enum', enum: YesNo, nullable: true })
  upsInverterChargesIncluded: YesNo;

  @Column({ type: 'enum', enum: YesNo })
  isPriceNegotiable: YesNo;

  @Column({ type: 'json', default: '[]' })
  priceIncludes: PriceIncludesItem[];

  // Media Fields
  @Column({ type: 'json', default: '[]' })
  images: string[];

  @Column({ type: 'varchar', length: 500, nullable: true })
  videoUrl: string;

  // Audit Fields
  @Column({ type: 'uuid' })
  createdBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @Column({ type: 'uuid' })
  updatedBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updater: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

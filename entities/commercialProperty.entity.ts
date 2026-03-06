import { CityEntity } from '@/entities/city.entity';
import { LocalityEntity } from '@/entities/locality.entity';
import { Project } from '@/entities/project.entity';
import { User } from '@/entities/user.entity';
import {
  AreaUnit,
  BrokerageOption,
  CommercialPropertyType,
  ListingType,
  MaintenanceFrequency,
  OwnershipType,
  ParkingType,
  PossessionStatus,
  PostedBy,
  PowerBackupOption,
  PriceIncludesItem,
  PropertyAge,
  RegistrationOption,
  RenewalStatus,
  VehicleType,
  WaterAvailability,
  YesNo,
  Zone
} from '@/enums';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';


@Entity('commercial_properties')
export class CommercialProperty {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Property Type Fields
  @Column({ type: 'enum', enum: ListingType })
  listingType: ListingType;

  @Column({ type: 'varchar', length: 255 })
  propertyTitle: string;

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

  // Commercial Details Fields
  @Column({ type: 'enum', enum: CommercialPropertyType })
  propertySubType: CommercialPropertyType;

  @Column({ type: 'varchar', length: 255, nullable: true })
  projectName?: string;

  @Column({ type: 'uuid', nullable: true })
  projectId: string;

  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column({ type: 'date' })
  availableFrom: Date;

  @Column({ type: 'enum', enum: PropertyAge })
  ageOfProperty: PropertyAge;

  @Column({ type: 'enum', enum: Zone })
  zone: Zone;

  @Column({ type: 'varchar', length: 255 })
  locationHub: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  sellableArea: number;

  @Column({ type: 'enum', enum: AreaUnit })
  sellableAreaUnit: AreaUnit;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  carpetArea: number;

  @Column({ type: 'enum', enum: AreaUnit })
  carpetAreaUnit: AreaUnit;

  @Column({ type: 'int' })
  totalFloors: number;

  @Column({ type: 'int' })
  yourFloor: number;

  @Column({ type: 'int', nullable: true })
  numberOfStaircase: number;

  @Column({ type: 'int', nullable: true })
  serviceLifts: number;

  @Column({ type: 'int', nullable: true })
  passengerLifts: number;

  @Column({ type: 'int', nullable: true })
  conferenceRooms: number;

  @Column({ type: 'enum', enum: YesNo })
  isParkingAvailable: YesNo;

  @Column({ type: 'json', nullable: true })
  parkingDetails: Array<{
    isFreeParking: YesNo;
    numberOfVehicles: number;
    parkingType: ParkingType;
    vehicleType: VehicleType;
  }>;

  @Column({ type: 'int', nullable: true })
  numberOfSeats: number;

  @Column({ type: 'int', nullable: true })
  numberOfCabins: number;

  @Column({ type: 'int', nullable: true })
  numberOfMeetingRooms: number;

  @Column({ type: 'int', nullable: true })
  privateWashrooms: number;

  @Column({ type: 'int', nullable: true })
  publicWashrooms: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nearbyLandmark: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: BrokerageOption, nullable: true })
  brokerageOption: BrokerageOption;

  @Column({ type: 'enum', enum: RegistrationOption, nullable: true })
  registrationOption: RegistrationOption;

  // Commercial Amenities Fields
  @Column({ type: 'json', default: '[]' })
  amenities: string[];

  @Column({ type: 'enum', enum: PowerBackupOption })
  powerBackupOption: PowerBackupOption;

  @Column({ type: 'enum', enum: WaterAvailability })
  waterAvailability: WaterAvailability;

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
  brokerage: number;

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

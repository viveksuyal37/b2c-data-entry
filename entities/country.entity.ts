import { StateEntity } from '@/entities/state.entity';
import { Status } from '@/enums/status.enum';
import { ICountry, ICountryTimeZone } from '@/schemas/country.schema';
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

import type { Point } from 'typeorm';

@Entity('countries')
@Index(['name'])
export class CountryEntity implements ICountry {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

    @Column()
    iso2!: string;

    @Column()
    iso3!: string;

    @Column({
        name: 'phone_code',
    })
    phoneCode!: string;

    @Column()
    capital!: string;

    @Column()
    currency!: string;

    @Column({
        name: 'currency_name',
    })
    currencyName!: string;

    @Column({
        name: 'currency_symbol',
    })
    currencySymbol!: string;

    @Column({
        type: 'simple-json',
    })
    timezones!: ICountryTimeZone[];

    @Column({
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326,
    })
    location!: Point;

    @Column()
    emoji!: string;

    @Column({
        name: 'emoji_unicode',
    })
    emojiUnicode!: string;

    @Column({
        type: 'enum',
        enum: Status,
        default: Status.ACTIVE,
    })
    status!: Status;

    @CreateDateColumn({
        name: 'created_at',
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: 'updated_at',
    })
    updatedAt!: Date;

    @DeleteDateColumn({
        name: 'deleted_at',
        nullable: true,
    })
    deletedAt?: Date;

    @OneToMany(() => StateEntity, state => state.country, { cascade: true })
    states!: StateEntity[];
}

import { Status } from '@/enums/status.enum';
import { IState } from '@/schemas';
import { CityEntity } from './city.entity';
import { CountryEntity } from './country.entity';


import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    OneToMany,

    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

import type { Point } from 'typeorm';

@Entity('states')
@Index(['name'])
export class StateEntity implements IState {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

    @Column({
        name: 'state_code',
        nullable: true,
    })
    stateCode?: string;

    @Column({
        type: 'geometry',
        spatialFeatureType: 'Point',
        srid: 4326,
    })
    location!: Point;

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

    @OneToMany(() => CityEntity, city => city.state, { cascade: true })
    cities!: CityEntity[];

    @ManyToOne(() => CountryEntity, country => country.states, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({
        name: 'country_id',
    })
    country!: CountryEntity;
}

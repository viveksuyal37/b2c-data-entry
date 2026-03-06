import { Status } from '@/enums';
import { ICity } from '@/schemas';
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { StateEntity } from './state.entity';

import type { Point } from 'typeorm';

@Entity('cities')
@Index(['name'])
export class CityEntity implements ICity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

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

    @ManyToOne(() => StateEntity, state => state.cities, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({
        name: 'state_id',
    })
    state!: StateEntity;

    @Column({
        name: 'country_id',
        type: 'uuid',
        nullable: false,
    })
    countryId!: string;
}

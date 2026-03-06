import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn
} from 'typeorm';
import { CityEntity } from './city.entity';

@Entity('localities')
@Index(['name'])
@Index(['placeId'], { unique: true })
export class LocalityEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 8,
    })
    lat!: number;

    @Column({
        type: 'decimal',
        precision: 11,
        scale: 8,
    })
    long!: number;

    @Column()
    name!: string;

    @Column({
        type: 'json',
        nullable: true,
    })
    placeType?: string[];

    @Column({
        name: 'place_id',
    })
    placeId!: string;

    @Column({
        name: 'formatted_address',
        type: 'text',
    })
    formattedAddress!: string;


    @CreateDateColumn({
        name: 'created_at',
    })
    createdAt!: Date;

    @ManyToOne(() => CityEntity, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({
        name: 'city_id',
    })
    city!: CityEntity;

    @Column({
        name: 'city_id',
        type: 'uuid',
        nullable: false,
    })
    cityId!: string;
}
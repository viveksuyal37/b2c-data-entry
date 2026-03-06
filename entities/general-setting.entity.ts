import {
    Column,
    Entity,
    PrimaryGeneratedColumn
} from "typeorm";

@Entity("general_settings")
export class GeneralSetting {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    // Document toggles
    @Column({ default: false })
    isOptionalFieldsHidden!: boolean;

}

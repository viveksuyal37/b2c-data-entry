
import { ICity } from '@/schemas/city.schema';
import { Point } from 'typeorm';

export interface IState {
    name: string;
    stateCode?: string;
    location: Point;
    cities: ICity[];
}

import { Point } from 'typeorm';

export interface ICity {
    name: string;
    location: Point;
}
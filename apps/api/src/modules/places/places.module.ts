import { Injectable, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChangeNotifier } from '../../core/change-notifier.js';
import { createCrudController } from '../../core/crud.controller.js';
import { CrudService } from '../../core/crud.service.js';
import { PublishableService } from '../../core/publishable.service.js';
import { Place, Practitioner } from './places.entities.js';

@Injectable()
export class PlacesService extends PublishableService<Place> {
  constructor(@InjectRepository(Place) orm: Repository<Place>, notifier: ChangeNotifier) {
    super('places', orm, { searchable: ['title', 'address'], order: { order: 'ASC', title: 'ASC' }, relations: { practitioners: true } }, notifier);
  }

  async published(): Promise<Place[]> {
    const places = await this.findPublished();
    for (const place of places) {
      place.practitioners.sort((a, b) => a.specialty.localeCompare(b.specialty, 'es') || a.name.localeCompare(b.name, 'es'));
    }
    return places;
  }
}

@Injectable()
export class PractitionersService extends CrudService<Practitioner> {
  constructor(@InjectRepository(Practitioner) orm: Repository<Practitioner>, notifier: ChangeNotifier) {
    super('practitioners', orm, { searchable: ['name', 'specialty'], order: { specialty: 'ASC', name: 'ASC' } }, notifier);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Place, Practitioner])],
  providers: [PlacesService, PractitionersService],
  controllers: [createCrudController('places', PlacesService), createCrudController('practitioners', PractitionersService)],
  exports: [PlacesService, PractitionersService],
})
export class PlacesModule {}

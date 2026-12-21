import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog, ChangeNotifier } from './change-notifier.js';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [ChangeNotifier],
  exports: [ChangeNotifier],
})
export class CoreModule {}

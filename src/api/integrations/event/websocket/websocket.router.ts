import { RouterBroker } from '@api/abstract/abstract.router';
import { InstanceDto } from '@api/dto/instance.dto';
import { EventDto } from '@api/integrations/event/event.dto';
import { HttpStatus } from '@api/routes/index.router';
import { eventManager } from '@api/server.module';
import { Logger } from '@config/logger.config';
import { eventSchema, instanceSchema } from '@validate/validate.schema';
import { RequestHandler, Router } from 'express';

export class WebsocketRouter extends RouterBroker {
  private readonly logger = new Logger('WebsocketRouter');

  constructor(...guards: RequestHandler[]) {
    super();
    this.router
      .post(this.routerPath('set'), ...guards, async (req, res) => {
        try {
          const response = await this.dataValidate<EventDto>({
            request: req,
            schema: eventSchema,
            ClassRef: EventDto,
            execute: (instance, data) => eventManager.websocket.set(instance.instanceName, data),
          });

          res.status(HttpStatus.CREATED).json(response);
        } catch (error) {
          this.logger.error({
            message: 'Failed to configure websocket',
            path: req.originalUrl,
            configuredServerUrl: process.env.SERVER_URL || '(empty)',
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          });
          throw error;
        }
      })
      .get(this.routerPath('find'), ...guards, async (req, res) => {
        const response = await this.dataValidate<InstanceDto>({
          request: req,
          schema: instanceSchema,
          ClassRef: InstanceDto,
          execute: (instance) => eventManager.websocket.get(instance.instanceName),
        });

        res.status(HttpStatus.OK).json(response);
      });
  }

  public readonly router: Router = Router();
}

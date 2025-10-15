import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.routes import router


logging.basicConfig(level=logging.INFO)

origins = ['*']

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(router)

@app.on_event('startup')
async def app_startup():
    logger = logging.getLogger(__name__)

    logger.info('#######################################')
    logger.info('### Zendesk proxy server running... ###')
    logger.info('---------------------------------------')
    logger.info('#######################################')

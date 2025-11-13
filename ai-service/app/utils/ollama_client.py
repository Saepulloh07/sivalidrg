# app/utils/ollama_client.py
import ollama
import json
import re
from typing import List, Dict, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class OllamaClient:
    """
    Client untuk berkomunikasi dengan Ollama API.
    Menggunakan Llama 3 8B Instruct (GGUF) untuk entity extraction.
    """
    
    def __init__(self, model: str = "sivalidrg-med-id", temperature: float = 0.1):
        """
        Args:
            model: Nama model Ollama yang akan digunakan
            temperature: Kontrol randomness (0.0 = deterministic, 1.0 = creative)
        """
        self.model = model
        self.temperature = temperature
        self._verify_model()
    
    def _verify_model(self):
        """Verifikasi bahwa model tersedia di Ollama."""
        try:
            models = ollama.list()
            available = [m['name'] for m in models.get('models', [])]
            if self.model not in available:
                logger.warning(f"Model {self.model} tidak ditemukan. Available: {available}")
        except Exception as e:
            logger.error(f"Tidak dapat memverifikasi model: {e}")
    
    def infer(self, prompt: str, max_retries: int = 2) -> List[Dict]:
        """
        Melakukan inferensi dengan Ollama API.
        
        Args:
            prompt: Prompt untuk model
            max_retries: Jumlah retry jika parsing gagal
            
        Returns:
            List of extracted entities dengan format:
            [{"tipe": "diagnosis"|"procedure", "deskripsi": "..."}]
        """
        for attempt in range(max_retries + 1):
            try:
                response = ollama.chat(
                    model=self.model,
                    messages=[{
                        'role': 'user',
                        'content': prompt
                    }],
                    options={
                        'temperature': self.temperature,
                        'top_p': 0.9,
                        'top_k': 40
                    }
                )
                
                content = response['message']['content'].strip()
                logger.info(f"Ollama raw response: {content[:200]}...")
                
                # Parse JSON from response
                entities = self._parse_json_response(content)
                
                # Validate entities
                validated = self._validate_entities(entities)
                
                if validated:
                    logger.info(f"Successfully extracted {len(validated)} entities")
                    return validated
                else:
                    logger.warning(f"No valid entities found (attempt {attempt + 1})")
                    
            except json.JSONDecodeError as e:
                logger.error(f"JSON parse error (attempt {attempt + 1}): {e}")
                logger.error(f"Raw content: {content}")
                
            except Exception as e:
                logger.error(f"Ollama error (attempt {attempt + 1}): {e}")
        
        # If all retries failed
        logger.error("All extraction attempts failed")
        return []
    
    def _parse_json_response(self, content: str) -> List[Dict]:
        """
        Parse JSON dari response, dengan handling untuk berbagai format.
        """
        # Try direct JSON parse
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass
        
        # Try to extract JSON from markdown code blocks
        json_match = re.search(r'```(?:json)?\s*(\[.*?\])\s*```', content, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass
        
        # Try to find JSON array in text
        array_match = re.search(r'\[.*\]', content, re.DOTALL)
        if array_match:
            try:
                return json.loads(array_match.group(0))
            except json.JSONDecodeError:
                pass
        
        raise json.JSONDecodeError("Cannot parse JSON from response", content, 0)
    
    def _validate_entities(self, entities: List[Dict]) -> List[Dict]:
        """
        Validasi bahwa entities memiliki struktur yang benar.
        """
        if not isinstance(entities, list):
            return []
        
        validated = []
        for ent in entities:
            if not isinstance(ent, dict):
                continue
            
            # Check required fields
            if 'tipe' not in ent or 'deskripsi' not in ent:
                logger.warning(f"Invalid entity structure: {ent}")
                continue
            
            # Validate tipe value
            tipe = str(ent['tipe']).lower()
            if tipe not in ['diagnosis', 'procedure']:
                logger.warning(f"Invalid tipe: {tipe}")
                continue
            
            # Validate deskripsi
            deskripsi = str(ent['deskripsi']).strip()
            if not deskripsi or len(deskripsi) < 3:
                logger.warning(f"Invalid deskripsi: {deskripsi}")
                continue
            
            validated.append({
                'tipe': tipe,
                'deskripsi': deskripsi
            })
        
        return validated
    
    def health_check(self) -> bool:
        """
        Check apakah Ollama service tersedia.
        """
        try:
            ollama.list()
            return True
        except Exception as e:
            logger.error(f"Ollama health check failed: {e}")
            return False